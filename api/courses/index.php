<?php
include_once '../config/database.php';
include_once '../config/session.php';
include_once '../config/auth.php';
$db = (new Database())->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    $admin = ($_GET['admin'] ?? '') === '1';
    if ($admin) require_roles(['admin','manager']);
    $stmt = $db->query('SELECT * FROM courses '.($admin ? '' : "WHERE status = 'published'").' ORDER BY sort_order ASC, id ASC');
    $rows = $stmt->fetchAll();
    foreach ($rows as &$row) $row['show_on_home'] = (bool)$row['show_on_home'];
    echo json_encode(['success'=>true,'data'=>$rows]); exit;
}
if ($method === 'DELETE') {
    require_roles(['admin','manager']);
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if (!$id) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid course ID']); exit; }
    try {
        $stmt = $db->prepare('DELETE FROM courses WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) { http_response_code(404); echo json_encode(['success'=>false,'error'=>'Course not found']); exit; }
        echo json_encode(['success'=>true,'message'=>'Course deleted']); exit;
    } catch (PDOException $e) {
        error_log('Course deletion failed: '.$e->getMessage());
        http_response_code(500);
        echo json_encode(['success'=>false,'error'=>'Could not delete course.']);
        exit;
    }
}
if (!in_array($method, ['POST','PUT'], true)) { http_response_code(405); echo json_encode(['success'=>false,'error'=>'Method not allowed']); exit; }
require_roles(['admin','manager']);
$p = json_decode(file_get_contents('php://input'), true);
if (!is_array($p)) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid JSON']); exit; }
foreach (['title'=>'Enter a course name.','short_description'=>'Add a short description.','content'=>'Add course details.','course_group'=>'Enter a category.'] as $key=>$message) {
    if (trim((string)($p[$key] ?? '')) === '') { http_response_code(400); echo json_encode(['success'=>false,'error'=>$message]); exit; }
}
if (!in_array($p['status'] ?? '', ['draft','published'], true)) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid status']); exit; }
$title = trim($p['title']);
$base = strtolower($title);
if (function_exists('iconv')) { $ascii = iconv('UTF-8','ASCII//TRANSLIT//IGNORE',$title); if ($ascii !== false) $base = strtolower($ascii); }
$base = trim(preg_replace('/[^a-z0-9]+/','-',$base),'-');
if ($base === '') $base = 'course';
$base = substr($base,0,180);
$id = $method === 'PUT' ? (int)($_GET['id'] ?? 0) : 0;
if ($method === 'PUT' && !$id) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Invalid course ID']); exit; }
if ($method === 'PUT') {
    $existing = $db->prepare('SELECT slug FROM courses WHERE id=:id'); $existing->execute([':id'=>$id]); $row=$existing->fetch();
    if (!$row) { http_response_code(404); echo json_encode(['success'=>false,'error'=>'Course not found']); exit; }
    $slug = $row['slug'];
} else {
    $slug=$base; $suffix=2; $check=$db->prepare('SELECT id FROM courses WHERE slug=:slug LIMIT 1');
    while (true) { $check->execute([':slug'=>$slug]); if (!$check->fetch()) break; $tail='-'.$suffix++; $slug=substr($base,0,190-strlen($tail)).$tail; }
}
$values = [':slug'=>$slug, ':title'=>$title, ':short_description'=>trim($p['short_description']), ':content'=>trim($p['content']), ':image_url'=>trim((string)($p['image_url'] ?? '')), ':image_alt'=>trim((string)($p['image_alt'] ?? '')), ':course_group'=>trim($p['course_group']), ':delivery_format'=>trim((string)($p['delivery_format'] ?? '')), ':duration'=>trim((string)($p['duration'] ?? '')), ':status'=>$p['status'], ':show_on_home'=>!empty($p['show_on_home']) ? 1 : 0, ':sort_order'=>max(0,(int)($p['sort_order'] ?? 0))];
try {
    if ($method === 'POST') $sql='INSERT INTO courses (slug,title,short_description,content,image_url,image_alt,course_group,delivery_format,duration,status,show_on_home,sort_order) VALUES (:slug,:title,:short_description,:content,:image_url,:image_alt,:course_group,:delivery_format,:duration,:status,:show_on_home,:sort_order)';
    else {
        // The course slug is intentionally stable after creation and is not
        // part of the UPDATE statement, so it must not be passed to execute().
        unset($values[':slug']);
        $sql='UPDATE courses SET title=:title,short_description=:short_description,content=:content,image_url=:image_url,image_alt=:image_alt,course_group=:course_group,delivery_format=:delivery_format,duration=:duration,status=:status,show_on_home=:show_on_home,sort_order=:sort_order WHERE id=:id';
        $values[':id']=$id;
    }
    $stmt=$db->prepare($sql); $stmt->execute($values);
    echo json_encode(['success'=>true,'id'=>$method==='POST' ? (int)$db->lastInsertId() : $id]);
} catch (PDOException $e) {
    error_log('Course API save failed: '.$e->getMessage());
    $duplicate=$e->getCode()==='23000';
    http_response_code($duplicate?409:500);
    echo json_encode(['success'=>false,'error'=>$duplicate?'Another course already uses this page link.':'Could not save course.']);
}
