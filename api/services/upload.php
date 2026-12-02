<?php
include_once '../config/session.php';
include_once '../config/auth.php';
require_roles(['admin','manager']);
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'No file uploaded']); exit; }
$file=$_FILES['file']; if ($file['size'] > 5*1024*1024) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'File too large (max 5MB)']); exit; }
$mime=(new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']); $allowed=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif']; if (!isset($allowed[$mime])) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Only JPG, PNG, WEBP, and GIF images are allowed']); exit; }
$dir=realpath(__DIR__.'/../../uploads'); if (!$dir) { http_response_code(500); echo json_encode(['success'=>false,'error'=>'Upload directory unavailable']); exit; }
$name='service_'.date('Ymd_His').'_'.bin2hex(random_bytes(4)).'.'.$allowed[$mime]; if (!move_uploaded_file($file['tmp_name'],$dir.DIRECTORY_SEPARATOR.$name)) { http_response_code(500); echo json_encode(['success'=>false,'error'=>'Could not save image']); exit; }
echo json_encode(['success'=>true,'url'=>'/uploads/'.$name]);
