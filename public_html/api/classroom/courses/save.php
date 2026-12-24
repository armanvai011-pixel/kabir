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
$description = trim((string) ($input['description'] ?? ''));
$descriptionBn = trim((string) ($input['description_bn'] ?? ''));
$category = trim((string) ($input['category'] ?? ''));
$difficulty = (string) ($input['difficulty'] ?? 'beginner');
$status = (string) ($input['status'] ?? 'draft');
$duration = trim((string) ($input['estimated_duration'] ?? ''));
$thumbnail = trim((string) ($input['thumbnail_url'] ?? ''));
if ($title === '' || mb_strlen($title) > 255) errorResponse('Course title is required.', 422);
if (!in_array($difficulty, ['beginner','intermediate','advanced'], true)) errorResponse('Invalid difficulty.', 422);
if (!in_array($status, ['draft','published','archived'], true)) errorResponse('Invalid course status.', 422);
if ($thumbnail !== '' && !str_starts_with($thumbnail, '/') && !filter_var($thumbnail, FILTER_VALIDATE_URL)) errorResponse('Invalid thumbnail URL.', 422);
try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $profile = classroomRequireProfileForActor($db, $user, $input);
    $profileId = (int) $profile['id'];
    $instructorId = (int) $user['id'];
    if ($id !== false && $id !== null) {
        $existing=$db->prepare('SELECT doctor_profile_id,instructor_id FROM classroom_courses WHERE id=:id');
        $existing->execute([':id'=>$id]);
        $row=$existing->fetch(PDO::FETCH_ASSOC);
        if(!$row)errorResponse('Course not found.',404);
        if(!classroomAdminActor($user)&&(int)$row['doctor_profile_id']!==$profileId)errorResponse('You are not authorized to edit another doctor classroom.',403);
        $stmt=$db->prepare('UPDATE classroom_courses SET title=:title,description=:description,description_bn=:description_bn,category=:category,difficulty=:difficulty,thumbnail_url=:thumbnail,status=:status,estimated_duration=:duration,doctor_profile_id=:doctor_profile_id,updated_at=NOW() WHERE id=:id');
        $stmt->execute([':title'=>$title,':description'=>$description,':description_bn'=>$descriptionBn ?: null,':category'=>$category ?: null,':difficulty'=>$difficulty,':thumbnail'=>$thumbnail ?: null,':status'=>$status,':duration'=>$duration ?: null,':doctor_profile_id'=>$profileId,':id'=>$id]);
        if ($stmt->rowCount()===0) { $exists=$db->prepare('SELECT 1 FROM classroom_courses WHERE id=:id');$exists->execute([':id'=>$id]);if(!$exists->fetchColumn())errorResponse('Course not found.',404); }
    } else {
        $stmt=$db->prepare('INSERT INTO classroom_courses(title,description,description_bn,category,difficulty,thumbnail_url,instructor_id,doctor_profile_id,status,estimated_duration) VALUES (:title,:description,:description_bn,:category,:difficulty,:thumbnail,:instructor,:doctor_profile_id,:status,:duration)');
        $stmt->execute([':title'=>$title,':description'=>$description,':description_bn'=>$descriptionBn ?: null,':category'=>$category ?: null,':difficulty'=>$difficulty,':thumbnail'=>$thumbnail ?: null,':instructor'=>$instructorId,':doctor_profile_id'=>$profileId,':status'=>$status,':duration'=>$duration ?: null]);
        $id=(int)$db->lastInsertId();
    }
    logAudit((int)$user['id'],null,$input['id']?'update':'create','classroom_course',$id,null,['title'=>$title,'status'=>$status]);
    $db->commit();
    successResponse(['id'=>$id],'Course saved successfully');
} catch(Throwable $e){if(isset($db)&&$db->inTransaction())$db->rollBack();error_log('Classroom course save error: '.$e->getMessage());errorResponse('Could not save course.',500);}
