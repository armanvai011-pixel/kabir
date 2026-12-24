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
$title = trim((string) ($input['title'] ?? ''));
$date = (string) ($input['class_date'] ?? '');
$start = (string) ($input['start_time'] ?? '');
$end = (string) ($input['end_time'] ?? '');
$type = (string) ($input['class_type'] ?? 'online');
$published = filter_var($input['is_published'] ?? false, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
$public = filter_var($input['is_public'] ?? true, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
$status = (string) ($input['status'] ?? 'upcoming');
if ($title === '' || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)
    || !preg_match('/^\d{2}:\d{2}/', $start) || !preg_match('/^\d{2}:\d{2}/', $end)
    || !in_array($type, ['online','offline','recorded'], true)
    || $published === null || $public === null
    || !in_array($status, ['upcoming','ongoing','completed','cancelled'], true)) {
    errorResponse('Invalid class schedule.', 422);
}

try {
    $db = Database::getInstance();
    $profile = classroomRequireProfileForActor($db, $user, $input);
    $profileId = (int) $profile['id'];
    $course = filter_var($input['course_id'] ?? null, FILTER_VALIDATE_INT, ['options'=>['allow_null'=>true]]);
    $lesson = filter_var($input['lesson_id'] ?? null, FILTER_VALIDATE_INT, ['options'=>['allow_null'=>true]]);
    $values = [
        ':title'=>$title, ':course'=>$course ?: null, ':lesson'=>$lesson ?: null,
        ':subject'=>trim((string) ($input['subject'] ?? '')) ?: null,
        ':topic'=>trim((string) ($input['topic'] ?? '')) ?: null,
        ':instructor'=>trim((string) ($input['instructor_name'] ?? '')) ?: null,
        ':date'=>$date, ':start'=>$start, ':end'=>$end, ':type'=>$type,
        ':meeting'=>($input['meeting_url'] ?? '') ?: null,
        ':venue'=>trim((string) ($input['venue'] ?? '')) ?: null,
        ':description'=>trim((string) ($input['description'] ?? '')) ?: null,
        ':prep'=>trim((string) ($input['preparation_instructions'] ?? '')) ?: null,
        ':published'=>$published ? 1 : 0, ':public'=>$public ? 1 : 0,
        ':status'=>$status, ':doctor_profile_id'=>$profileId,
    ];
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
    if ($id !== false && $id !== null) {
        $existing = $db->prepare('SELECT doctor_profile_id FROM classroom_class_schedules WHERE id=:id');
        $existing->execute([':id'=>$id]);
        $row = $existing->fetch(PDO::FETCH_ASSOC);
        if (!$row) errorResponse('Class schedule not found.', 404);
        if (!classroomAdminActor($user) && (int) $row['doctor_profile_id'] !== $profileId) {
            errorResponse('You are not authorized to edit another doctor schedule.', 403);
        }
        $values[':id']=$id;
        $stmt=$db->prepare('UPDATE classroom_class_schedules SET title=:title,course_id=:course,lesson_id=:lesson,subject=:subject,topic=:topic,instructor_name=:instructor,class_date=:date,start_time=:start,end_time=:end,class_type=:type,meeting_url=:meeting,venue=:venue,description=:description,preparation_instructions=:prep,is_published=:published,is_public=:public,status=:status,doctor_profile_id=:doctor_profile_id WHERE id=:id');
        $stmt->execute($values);
    } else {
        $values[':created_by']=(int) $user['id'];
        $stmt=$db->prepare('INSERT INTO classroom_class_schedules(title,course_id,lesson_id,subject,topic,instructor_name,class_date,start_time,end_time,class_type,meeting_url,venue,description,preparation_instructions,is_published,is_public,status,doctor_profile_id,created_by) VALUES(:title,:course,:lesson,:subject,:topic,:instructor,:date,:start,:end,:type,:meeting,:venue,:description,:prep,:published,:public,:status,:doctor_profile_id,:created_by)');
        $stmt->execute($values);
        $id=(int)$db->lastInsertId();
    }
    logAudit((int)$user['id'],null,$input['id']?'update':'create','classroom_class',$id,null,['title'=>$title,'doctor_profile_id'=>$profileId]);
    successResponse(['id'=>$id],'Class schedule saved');
} catch (Throwable $e) {
    error_log('Class schedule save error: '.$e->getMessage());
    errorResponse('Could not save class schedule.',500);
}
