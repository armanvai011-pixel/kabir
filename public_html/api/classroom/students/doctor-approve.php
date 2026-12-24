<?php
require_once __DIR__ . '/../../config_loader.php';
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../auth/middleware.php';
require_once __DIR__ . '/../../doctor_identity.php';
require_once __DIR__ . '/../common.php';

handleCors();
requireMethod('POST');
$actor = requireAuth();
$input = getJsonInput();
$enrollmentId = (int) ($input['enrollment_id'] ?? $input['student_id'] ?? 0);
$reason = trim((string) ($input['reason'] ?? ''));
if ($enrollmentId < 1) errorResponse('A valid enrollment or student ID is required.', 422);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $profile = classroomRequireProfileForActor($db, $actor, $input);
    $profileId = (int) $profile['id'];

    $stmt = $db->prepare(
        'SELECT cer.id,cer.student_id,cer.doctor_profile_id,cer.status '
        . 'FROM classroom_enrollment_requests cer '
        . 'WHERE cer.id=:id OR cer.student_id=:student_id '
        . 'AND cer.doctor_profile_id=:doctor_profile_id '
        . 'ORDER BY cer.id DESC LIMIT 1 FOR UPDATE'
    );
    $stmt->execute([
        ':id' => $enrollmentId,
        ':student_id' => $enrollmentId,
        ':doctor_profile_id' => $profileId,
    ]);
    $request = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$request) errorResponse('Enrollment request not found for this classroom.', 404);
    if ((int) $request['doctor_profile_id'] !== $profileId) {
        errorResponse('You are not authorized to approve another doctor classroom.', 403);
    }

    $update = $db->prepare(
        "UPDATE classroom_enrollment_requests SET status='approved',is_active=1,"
        . 'decided_by_user_id=:actor,decided_at=NOW(),decision_reason=:reason '
        . 'WHERE id=:id'
    );
    $update->execute([
        ':actor' => (int) $actor['id'],
        ':reason' => $reason ?: null,
        ':id' => (int) $request['id'],
    ]);
    $db->prepare(
        'INSERT INTO classroom_access_audit '
        . '(actor_user_id,doctor_profile_id,student_id,action,entity_type,entity_id,reason) '
        . 'VALUES (:actor,:doctor,:student,\'approve\',\'classroom_enrollment\',:entity,:reason)'
    )->execute([
        ':actor' => (int) $actor['id'],
        ':doctor' => $profileId,
        ':student' => (int) $request['student_id'],
        ':entity' => (int) $request['id'],
        ':reason' => $reason ?: null,
    ]);
    $db->commit();
    successResponse(['enrollment_id' => (int) $request['id'], 'status' => 'approved'], 'Enrollment approved.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Doctor classroom approval error: ' . $e->getMessage());
    errorResponse('Could not approve classroom enrollment.', 500);
}
