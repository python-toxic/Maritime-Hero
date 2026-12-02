<?php
/**
 * Database Configuration & Base Headers
 * 
 * Handles PDO connection and CORS headers.
 */

// Skip HTTP headers when included from CLI cron jobs
$isCliRequest = php_sapi_name() === 'cli';

// Credentialed CORS must use an explicit origin allowlist. Same-origin requests
// do not need CORS; cross-origin deployments should set API_ALLOWED_ORIGINS to
// a comma-separated list of exact frontend origins.
if (!$isCliRequest) {
    header('Vary: Origin');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $configuredOrigins = getenv('API_ALLOWED_ORIGINS') ?: '';
    $allowedOrigins = array_filter(array_map('trim', explode(',', $configuredOrigins)));

    if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Max-Age: 86400');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        if ($origin === '' || !in_array($origin, $allowedOrigins, true)) {
            http_response_code(403);
            exit;
        }

        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
        http_response_code(204);
        exit;
    }
}

// Global Headers (web requests only)
if (!$isCliRequest) {
    header('Content-Type: application/json; charset=utf-8');
}

class Database {
    // Configure these values in the PHP runtime environment.
    private $host;
    private $db_name;
    private $username;
    private $password;
    public $conn;

    public function __construct() {
        $this->host = getenv('DB_HOST') ?: 'localhost';
        $this->db_name = getenv('DB_NAME') ?: '';
        $this->username = getenv('DB_USER') ?: '';
        $this->password = getenv('DB_PASSWORD') ?: '';
    }

    // Get the database connection
    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->exec("set names utf8mb4");
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $exception) {
            echo json_encode(["success" => false, "error" => "Database connection error."]);
            exit;
        }

        return $this->conn;
    }
}
