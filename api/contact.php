<?php
/**
 * POST /api/contact.php
 * Public SOS India enquiry endpoint. This endpoint is independent of the CMS
 * database and the legacy PHP homepage.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function contact_response($status, $success, $message) {
    http_response_code($status);
    echo json_encode([
        'success' => $success,
        ($success ? 'message' : 'error') => $message,
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    contact_response(405, false, 'This endpoint accepts POST requests only.');
}

$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType !== 'application/json') {
    contact_response(415, false, 'Send the enquiry as JSON.');
}

$declaredLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($declaredLength > 16384) {
    contact_response(413, false, 'The enquiry is too large. Please shorten your message and try again.');
}

$rawBody = file_get_contents('php://input', false, null, 0, 16385);
if ($rawBody === false || strlen($rawBody) > 16384) {
    contact_response(413, false, 'The enquiry is too large. Please shorten your message and try again.');
}

$payload = json_decode($rawBody, true);
if (!is_array($payload) || json_last_error() !== JSON_ERROR_NONE) {
    contact_response(400, false, 'The request could not be read. Please check the form and try again.');
}

// Honeypot: real visitors never see or complete this field.
if (isset($payload['website']) && trim((string) $payload['website']) !== '') {
    contact_response(400, false, 'The enquiry could not be accepted. Please try again.');
}

function contact_value($payload, $key, $maxBytes, $allowNewlines = false, $optional = false) {
    if (!array_key_exists($key, $payload)) {
        return $optional ? '' : null;
    }
    if (!is_string($payload[$key])) {
        return null;
    }

    $value = trim(str_replace(["\r\n", "\r"], "\n", $payload[$key]));
    $controlPattern = $allowNewlines ? '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/';
    $value = preg_replace($controlPattern, '', $value);
    if (!is_string($value) || strlen($value) > $maxBytes) {
        return null;
    }
    return $value;
}

$name = contact_value($payload, 'name', 120);
$email = contact_value($payload, 'email', 254);
$phone = contact_value($payload, 'phone', 60, false, true);
$organization = contact_value($payload, 'organization', 160, false, true);
$message = contact_value($payload, 'message', 5000, true);

if ($name === null || $name === '') {
    contact_response(422, false, 'Enter your name.');
}
if ($email === null || $email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    contact_response(422, false, 'Enter a valid email address.');
}
if ($phone === null || $organization === null) {
    contact_response(422, false, 'One of the optional fields is too long. Please shorten it and try again.');
}
if ($message === null || $message === '') {
    contact_response(422, false, 'Tell us a little about what you need.');
}

// A low-volume, hashed-IP limit helps reduce automated abuse without retaining raw IP addresses.
function contact_within_rate_limit() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $filePath = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR)
        . DIRECTORY_SEPARATOR
        . 'sos-contact-' . hash('sha256', $ip) . '.json';
    $file = @fopen($filePath, 'c+');
    if ($file === false) {
        // Some shared hosts do not permit temporary-file writes; the honeypot remains active.
        return true;
    }

    if (!flock($file, LOCK_EX)) {
        fclose($file);
        return true;
    }

    rewind($file);
    $stored = stream_get_contents($file);
    $times = json_decode($stored ?: '[]', true);
    if (!is_array($times)) $times = [];
    $now = time();
    $times = array_values(array_filter($times, function ($time) use ($now) {
        return is_int($time) && $time > ($now - 600);
    }));

    if (count($times) >= 5) {
        flock($file, LOCK_UN);
        fclose($file);
        return false;
    }

    $times[] = $now;
    rewind($file);
    ftruncate($file, 0);
    fwrite($file, json_encode($times));
    fflush($file);
    flock($file, LOCK_UN);
    fclose($file);
    return true;
}

if (!contact_within_rate_limit()) {
    header('Retry-After: 600');
    contact_response(429, false, 'Too many enquiries were sent from this connection. Please wait a few minutes and try again.');
}

$recipient = 'info@sosindi.com';
$sender = 'info@sosindi.com';
$subject = 'Website enquiry for SOS India';
$safeName = str_replace(["\r", "\n"], ' ', $name);
$safeEmail = str_replace(["\r", "\n"], '', $email);

$body = "A new enquiry was submitted through the SOS India website.\n\n"
    . "Name: {$safeName}\n"
    . "Email: {$safeEmail}\n"
    . "Phone / WhatsApp: " . ($phone !== '' ? $phone : 'Not provided') . "\n"
    . "Company or vessel / facility: " . ($organization !== '' ? $organization : 'Not provided') . "\n\n"
    . "Message:\n{$message}\n";

$headers = [
    'From: SOS India <' . $sender . '>',
    'Reply-To: ' . $safeEmail,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$encodedSubject = function_exists('mb_encode_mimeheader')
    ? mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n")
    : $subject;

// mail() uses the server's configured transport and returns false if it cannot
// accept the message. The live Mail.php file is not part of this repository.
$sent = @mail($recipient, $encodedSubject, $body, implode("\r\n", $headers));
if (!$sent) {
    contact_response(503, false, 'Your message could not be sent right now. Please try again or contact us by phone or email.');
}

contact_response(200, true, 'Your message has been sent. The SOS India team will be in touch.');
?>
