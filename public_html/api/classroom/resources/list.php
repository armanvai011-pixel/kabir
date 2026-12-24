<?php
require_once __DIR__ . '/../../config_loader.php';
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../auth/middleware.php';
handleCors();
requireMethod('GET');
$admin=getParam('admin','0')==='1';
if($admin)$user=requirePermission('manage_homepage_content');
try{$db=Database::getInstance();$where=$admin?'':'WHERE 1=0';$stmt=$db->query("SELECT id,lesson_id,course_id,doctor_profile_id,original_name,title,description,subject,mime_type,size_bytes,upload_type,is_featured,is_published,is_public,created_at FROM classroom_resources $where ORDER BY is_featured DESC,created_at DESC");successResponse(['resources'=>$stmt->fetchAll(PDO::FETCH_ASSOC)],'Resources retrieved');}catch(Throwable$e){error_log('Classroom resources list error: '.$e->getMessage());errorResponse('Could not load resources.',500);}
