<?php
require_once __DIR__ . '/../../config_loader.php';
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../auth/middleware.php';
require_once __DIR__ . '/../common.php';

handleCors();
requireMethod('POST');
$user = requireAuth();
requireCsrfToken();
$input = getJsonInput();
$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$title = trim((string) ($input['title'] ?? ''));
$date = (string) ($input['exam_date'] ?? '');
$time = (string) ($input['start_time'] ?? '');
$duration = filter_var($input['duration_minutes'] ?? 60, FILTER_VALIDATE_INT);
$published = filter_var($input['is_published'] ?? false, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
$public = filter_var($input['is_public'] ?? true, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
$status = (string) ($input['status'] ?? 'upcoming');
if ($title === '' || !preg_match('/^\d{4}-\d{2}-\d{2}$/',$date)
    || !preg_match('/^\d{2}:\d{2}(:\d{2})?$/',$time) || $duration === false || $duration < 1
    || $published === null || $public === null
    || !in_array($status,['upcoming','ongoing','completed','cancelled'],true)) {
    errorResponse('Invalid exam schedule.',422);
}
try {
    $db = Database::getInstance();
    $profile = classroomRequireProfileForActor($db,$user,$input);
    $profileId=(int)$profile['id'];
    $values=[
        ':title'=>$title, ':description'=>trim((string)($input['description']??'')),
        ':subject'=>trim((string)($input['subject']??'')) ?: null, ':date'=>$date,
        ':time'=>$time, ':duration'=>$duration,
        ':instructions'=>trim((string)($input['instructions']??'')) ?: null,
        ':published'=>$published?1:0, ':public'=>$public?1:0, ':status'=>$status,
        ':doctor_profile_id'=>$profileId,
    ];
    if($id!==false&&$id!==null){
        $existing=$db->prepare('SELECT doctor_profile_id FROM classroom_exam_schedules WHERE id=:id');
        $existing->execute([':id'=>$id]);
        $row=$existing->fetch(PDO::FETCH_ASSOC);
        if(!$row)errorResponse('Exam schedule not found.',404);
        if(!classroomAdminActor($user)&&(int)$row['doctor_profile_id']!==$profileId)errorResponse('You are not authorized to edit another doctor exam schedule.',403);
        $values[':id']=$id;
        $stmt=$db->prepare('UPDATE classroom_exam_schedules SET title=:title,description=:description,subject=:subject,exam_date=:date,start_time=:time,duration_minutes=:duration,instructions=:instructions,status=:status,is_published=:published,is_public=:public,doctor_profile_id=:doctor_profile_id WHERE id=:id');
        $stmt->execute($values);
    }else{
        $values[':created_by']=(int)$user['id'];
        $stmt=$db->prepare('INSERT INTO classroom_exam_schedules(title,description,subject,exam_date,start_time,duration_minutes,instructions,status,is_published,is_public,doctor_profile_id,created_by) VALUES(:title,:description,:subject,:date,:time,:duration,:instructions,:status,:published,:public,:doctor_profile_id,:created_by)');
        $stmt->execute($values);
        $id=(int)$db->lastInsertId();
    }
    logAudit((int)$user['id'],null,$input['id']?'update':'create','classroom_exam',$id,null,['title'=>$title,'doctor_profile_id'=>$profileId]);
    successResponse(['id'=>$id],'Exam schedule saved');
}catch(Throwable $e){
    error_log('Exam save error: '.$e->getMessage());
    errorResponse('Could not save exam schedule.',500);
}
