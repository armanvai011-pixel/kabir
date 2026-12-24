<?php
require_once __DIR__ . '/../../config_loader.php';
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../auth/middleware.php';
handleCors();
requireMethod('GET');
$id=filter_var(getParam('id'),FILTER_VALIDATE_INT);
if($id===false||$id<1)errorResponse('Invalid resource ID.',422);
try{$db=Database::getInstance();$stmt=$db->prepare('SELECT * FROM classroom_resources WHERE id=:id');$stmt->execute([':id'=>$id]);$resource=$stmt->fetch(PDO::FETCH_ASSOC);if(!$resource)errorResponse('Resource not found.',404);
$authorized=false;$user=null;
try{$user=getAuthUser();}catch(Throwable$e){$user=null;}
require_once __DIR__ . '/../doctor_identity.php';
require_once __DIR__ . '/common.php';
// Public resources are never returned by this download endpoint.
if($user&&classroomAdminActor($user))$authorized=true;
if($user&&in_array($user['role']??'',doctorRoles(),true)){
    $profileId=(int)($resource['doctor_profile_id']??0);
    if($profileId<1&&(!empty($resource['course_id']))){
        $courseStmt=$db->prepare('SELECT doctor_profile_id FROM classroom_courses WHERE id=:id');
        $courseStmt->execute([':id'=>$resource['course_id']]);
        $profileId=(int)$courseStmt->fetchColumn();
    }
    if($profileId>0){
        try{$owned=resolveDoctorProfileForUser($db,(int)$user['id']);$authorized=$owned&&((int)$owned['id']===$profileId);}catch(Throwable$e){$authorized=false;}
    }
}
if(!$authorized&&$user&&($user['role']??'')==='student'){
    $profileId=(int)($resource['doctor_profile_id']??0);
    if($profileId<1&&(!empty($resource['course_id']))){
        $courseStmt=$db->prepare('SELECT doctor_profile_id FROM classroom_courses WHERE id=:id');
        $courseStmt->execute([':id'=>$resource['course_id']]);
        $profileId=(int)$courseStmt->fetchColumn();
    }
    $access=classroomStudentCanAccess($db,(int)$user['id'],$profileId>0?$profileId:null);
    $authorized=$access['allowed'];
}
if(!$authorized)errorResponse('You are not authorized to access this resource.',403);
$path=__DIR__.'/../../../'.ltrim((string)$resource['path'],'/');
$real=realpath($path);$root=realpath(__DIR__.'/../../../assets/uploads/classroom');if(!$real||!$root||!str_starts_with($real,rtrim($root,'/').'/'))errorResponse('Resource file is unavailable.',404);header('Content-Type: '.($resource['mime_type']?:'application/octet-stream'));header('Content-Disposition: inline; filename="'.basename((string)$resource['original_name']).'"');header('X-Content-Type-Options: nosniff');header('Content-Length: '.filesize($real));readfile($real);exit;}catch(Throwable$e){error_log('Classroom resource download error: '.$e->getMessage());errorResponse('Could not open resource.',500);}
