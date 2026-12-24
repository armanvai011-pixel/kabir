<?php
require_once __DIR__ . '/../config_loader.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/../doctor_identity.php';

function classroomTableColumnExists(PDO $db, string $table, string $column): bool
{
    $stmt = $db->prepare(
        'SELECT COUNT(*) FROM information_schema.COLUMNS '
        . 'WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=:table_name AND COLUMN_NAME=:column_name'
    );
    $stmt->execute([':table_name' => $table, ':column_name' => $column]);
    return (int) $stmt->fetchColumn() > 0;
}

function classroomTableExists(PDO $db, string $table): bool
{
    $stmt = $db->prepare(
        'SELECT COUNT(*) FROM information_schema.TABLES '
        . 'WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=:table_name'
    );
    $stmt->execute([':table_name' => $table]);
    return (int) $stmt->fetchColumn() > 0;
}

function classroomAdminActor(array $actor): bool
{
    $role = (string) ($actor['role'] ?? '');
    $sessionType = (string) ($actor['session_type'] ?? '');
    return $sessionType === 'admin_content'
        || in_array($role, ['admin', 'super_admin', 'system_admin'], true);
}

function classroomRequireProfileForActor(PDO $db, array $actor, mixed $requested = null): array
{
    if (classroomAdminActor($actor)) {
        $profileId = is_array($requested)
            ? (int) ($requested['doctor_profile_id'] ?? $requested['doctorId'] ?? 0)
            : (int) $requested;
        $profile = $profileId > 0 ? resolveDoctorProfile($db, $profileId) : null;
        if (!$profile) errorResponse('A valid published doctor classroom is required.', 422);
        return $profile;
    }

    $profile = requireDoctorAction($db, $actor, is_array($requested) ? $requested : null);
    return $profile;
}

function classroomHasApprovedEnrollment(PDO $db, int $studentId, int $doctorProfileId): bool
{
    if (!classroomTableExists($db, 'classroom_enrollment_requests')) return false;
    $stmt = $db->prepare(
        "SELECT 1 FROM classroom_enrollment_requests "
        . "WHERE student_id=:student_id AND doctor_profile_id=:doctor_profile_id "
        . "AND status='approved' AND is_active=1 LIMIT 1"
    );
    $stmt->execute([
        ':student_id' => $studentId,
        ':doctor_profile_id' => $doctorProfileId,
    ]);
    return (bool) $stmt->fetchColumn();
}

function classroomStudentCanAccess(PDO $db, int $userId, ?int $doctorProfileId = null): array
{
    $stmt = $db->prepare(
        'SELECT cs.id, cs.student_id, cs.status, cs.requested_doctor_profile_id, '
        . 'u.is_active, u.registration_status, u.approval_status '
        . 'FROM classroom_students cs JOIN users u ON u.id=cs.user_id '
        . 'WHERE cs.user_id=:user_id LIMIT 1'
    );
    $stmt->execute([':user_id' => $userId]);
    $student = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$student
        || $student['status'] !== 'approved'
        || (int) $student['is_active'] !== 1
        || $student['registration_status'] !== 'approved'
        || $student['approval_status'] !== 'approved') {
        return ['allowed' => false, 'student' => $student];
    }

    $profileId = $doctorProfileId;
    if (!$profileId) {
        $profileId = (int) ($student['requested_doctor_profile_id'] ?? 0);
    }
    if ($profileId < 1) return ['allowed' => false, 'student' => $student];
    $allowed = classroomHasApprovedEnrollment($db, (int) $student['id'], $profileId);
    return ['allowed' => $allowed, 'student' => $student];
}
