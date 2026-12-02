<?php
include_once '../config/database.php';
include_once '../config/session.php';
include_once '../config/auth.php';
$db = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    $admin = ($_GET['admin'] ?? '') === '1';
    if ($admin) require_roles(['admin','manager']);
    $stmt = $db->query('SELECT * FROM services '.($admin ? '' : "WHERE status = 'published'").' ORDER BY sort_order ASC, id ASC');
    $rows = $stmt->fetchAll();
    foreach ($rows as &$row) { $row['focus'] = json_decode($row['focus'], true) ?: []; }
    echo json_encode(['success'=>true,'data'=>$rows]); exit;
}
if ($method === 'DELETE') {
    require_roles(['admin','manager']);
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if (!$id) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid service ID']); exit; }
    try {
        $stmt = $db->prepare('DELETE FROM services WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) { http_response_code(404); echo json_encode(['success'=>false,'error'=>'Service not found']); exit; }
        echo json_encode(['success'=>true,'message'=>'Service deleted']); exit;
    } catch (PDOException $e) {
        error_log('Service deletion failed: '.$e->getMessage());
        http_response_code(500);
        echo json_encode(['success'=>false,'error'=>'Could not delete service.']);
        exit;
    }
}
if (!in_array($method, ['POST','PUT'], true)) { http_response_code(405); echo json_encode(['success'=>false,'error'=>'Method not allowed']); exit; }
require_roles(['admin','manager']);
$p = json_decode(file_get_contents('php://input'), true);
if (!is_array($p)) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid JSON']); exit; }
$requiredMessages = [
    'title' => 'Enter a service name.',
    'short_description' => 'Add a short description.',
    'summary' => 'Add details about this service.',
    'service_group' => 'Enter a category.',
];
foreach ($requiredMessages as $required => $message) {
    if (trim((string)($p[$required] ?? '')) === '') {
        http_response_code(400);
        echo json_encode(['success'=>false,'error'=>$message]);
        exit;
    }
}
if (!in_array($p['status'] ?? '', ['draft','published'], true)) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid status']); exit; }
if (isset($p['focus']) && !is_array($p['focus'])) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Focus must be a list']); exit; }
if (isset($p['image_url']) && !is_string($p['image_url'])) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid image URL']); exit; }
if (isset($p['show_on_home']) && !in_array($p['show_on_home'], [true, false, 0, 1, '0', '1'], true)) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid homepage visibility']); exit; }
if (isset($p['sort_order']) && !is_numeric($p['sort_order'])) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid display order']); exit; }
$title = trim($p['title']);
$slugBase = strtolower($title);
if (function_exists('iconv')) {
    $asciiTitle = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $title);
    if ($asciiTitle !== false) $slugBase = strtolower($asciiTitle);
}
$slugBase = trim(preg_replace('/[^a-z0-9]+/', '-', $slugBase), '-');
if ($slugBase === '') $slugBase = 'service';
$slugBase = substr($slugBase, 0, 180);
$slugBase = rtrim($slugBase, '-');
$id = $method === 'PUT' ? (int)($_GET['id'] ?? 0) : 0;
if ($method === 'PUT' && !$id) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid service ID']); exit; }

// Keep existing public links stable when a service name changes. New services
// get a name-derived slug, with a numeric suffix when that slug is taken.
if ($method === 'PUT') {
    $existing = $db->prepare('SELECT slug FROM services WHERE id=:id');
    $existing->execute([':id'=>$id]);
    $current = $existing->fetch();
    if (!$current) { http_response_code(404); echo json_encode(['success'=>false,'error'=>'Service not found']); exit; }
    $slug = $current['slug'];
} else {
    $slug = $slugBase;
    $suffix = 2;
    $check = $db->prepare('SELECT id FROM services WHERE slug=:slug LIMIT 1');
    while (true) {
        $check->execute([':slug'=>$slug]);
        if (!$check->fetch()) break;
        $ending = '-'.$suffix++;
        $slug = substr($slugBase, 0, 190 - strlen($ending)).$ending;
    }
}
$values = [':slug'=>$slug,':title'=>$title,':short_description'=>trim($p['short_description']),':summary'=>trim($p['summary']),':focus'=>json_encode(array_values($p['focus'] ?? []), JSON_UNESCAPED_UNICODE),':service_group'=>trim($p['service_group']),':image_url'=>trim($p['image_url'] ?? ''),':status'=>$p['status'],':show_on_home'=>!empty($p['show_on_home']) ? 1 : 0,':sort_order'=>max(0,(int)($p['sort_order'] ?? 0))];
try {
 if ($method === 'POST') { $sql='INSERT INTO services (slug,title,short_description,summary,focus,service_group,image_url,status,show_on_home,sort_order) VALUES (:slug,:title,:short_description,:summary,:focus,:service_group,:image_url,:status,:show_on_home,:sort_order)'; }
 else { $sql='UPDATE services SET slug=:slug,title=:title,short_description=:short_description,summary=:summary,focus=:focus,service_group=:service_group,image_url=:image_url,status=:status,show_on_home=:show_on_home,sort_order=:sort_order WHERE id=:id'; $values[':id']=$id; }
 $stmt=$db->prepare($sql); $stmt->execute($values);
 if ($method === 'PUT' && $stmt->rowCount() === 0) { $check=$db->prepare('SELECT id FROM services WHERE id=:id'); $check->execute([':id'=>$values[':id']]); if (!$check->fetch()) { http_response_code(404); echo json_encode(['success'=>false,'error'=>'Service not found']); exit; } }
 echo json_encode(['success'=>true,'id'=>$method==='POST' ? $db->lastInsertId() : (int)$_GET['id']]);
} catch (PDOException $e) {
 $duplicate = $e->getCode() === '23000';
 http_response_code($duplicate ? 409 : 500);
 echo json_encode(['success'=>false,'error'=>$duplicate ? 'Another service already uses this page link. Please try again.' : 'Could not save service. Check your connection and try again.']);
}
