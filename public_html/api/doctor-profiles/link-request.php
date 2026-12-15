<?php
require_once __DIR__ . '/link-common.php';
handleCors();
requireMethod('POST');
$doctor = requireAuth();
requireCsrfToken();

if (($doctor['session_type'] ?? '') !== 'user'
    || !in_array((string) ($doctor['role'] ?? ''), doctorRoles(), true)) {
    errorResponse('Only an active internal Doctor account can request a profile link.', 403);
}
if ((int) ($doctor['is_active'] ?? 0) !== 1) {
    errorResponse('Your Doctor account is inactive.', 403);
}

$input = getJsonInput();
$profileId = filter_var(
    $input['doctor_profile_id'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);
$email = strtolower(trim((string) ($input['gmail'] ?? $input['email'] ?? '')));
if ($profileId === false || $profileId === null) {
    errorResponse('A valid doctor profile is required.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !str_ends_with($email, '@gmail.com')) {
    errorResponse('A valid Gmail address is required.', 422);
}

try {
    $db = Database::getInstance();
    $userStmt = $db->prepare(
        'SELECT id, email, full_name, email_verified_at, role, is_active
         FROM users WHERE id=:id LIMIT 1'
    );
    $userStmt->execute([':id' => (int) $doctor['id']]);
    $user = $userStmt->fetch(PDO::FETCH_ASSOC);
    if (!$user || (int) $user['is_active'] !== 1
        || !in_array((string) $user['role'], doctorRoles(), true)) {
        errorResponse('Your Doctor account is inactive or does not have Doctor access.', 403);
    }
    if (empty($user['email_verified_at'])) {
        errorResponse('Your Gmail address must be verified before requesting a profile link.', 403);
    }
    if (strtolower(trim((string) $user['email'])) !== $email) {
        errorResponse('The submitted Gmail address does not match your verified account.', 403);
    }

    $db->beginTransaction();
    $profileStmt = $db->prepare(
        'SELECT id, name, name_bn, slug, user_id, status, suspended_at, archived_at, deleted_at
         FROM doctor_profiles WHERE id=:id FOR UPDATE'
    );
    $profileStmt->execute([':id' => (int) $profileId]);
    $profile = $profileStmt->fetch(PDO::FETCH_ASSOC);
    if (!$profile || !empty($profile['deleted_at']) || !empty($profile['archived_at'])
        || !empty($profile['suspended_at'])
        || in_array((string) $profile['status'], ['draft', 'pending', 'unpublished', 'archived', 'trashed'], true)) {
        errorResponse('The selected public doctor profile is unavailable.', 422);
    }
    if (!empty($profile['user_id'])) {
        errorResponse('This doctor profile is already linked to an internal account.', 409);
    }
    if (!doctorProfileLinkNameMatches($profile, $user)) {
        errorResponse('The selected public profile does not match your Doctor account.', 422);
    }

    $conflict = $db->prepare(
        'SELECT id FROM doctor_profiles WHERE user_id=:user_id AND id<>:profile_id LIMIT 1'
    );
    $conflict->execute([
        ':user_id' => (int) $user['id'],
        ':profile_id' => (int) $profileId,
    ]);
    if ($conflict->fetchColumn()) {
        errorResponse('Your account is already linked to another doctor profile.', 409);
    }

    $pending = $db->prepare(
        'SELECT id FROM doctor_profile_link_requests
         WHERE status=\'pending\' AND (doctor_profile_id=:profile_id OR requested_by_user_id=:user_id)
         LIMIT 1'
    );
    $pending->execute([
        ':profile_id' => (int) $profileId,
        ':user_id' => (int) $user['id'],
    ]);
    if ($pending->fetchColumn()) {
        errorResponse('A pending link request already exists for this account or profile.', 409);
    }

    $insert = $db->prepare(
        'INSERT INTO doctor_profile_link_requests
         (doctor_profile_id, requested_by_user_id, requested_email, status)
         VALUES (:doctor_profile_id, :user_id, :email, \'pending\')'
    );
    $insert->execute([
        ':doctor_profile_id' => (int) $profileId,
        ':user_id' => (int) $user['id'],
        ':email' => $email,
    ]);
    $requestId = (int) $db->lastInsertId();
    logAudit(
        (int) $user['id'],
        null,
        'doctor_profile_link_requested',
        'doctor_profile_link_request',
        $requestId,
        null,
        ['doctor_profile_id' => (int) $profileId, 'requested_email' => $email]
    );
    $db->commit();
    successResponse([
        'request_id' => $requestId,
        'status' => 'pending',
        'doctor_profile_id' => (int) $profileId,
    ], 'Your profile link request is pending administrator approval.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    if ($e instanceof PDOException && (int) $e->getCode() === 23000) {
        errorResponse('A conflicting profile link request already exists.', 409);
    }
    error_log('Doctor profile link request failed: ' . $e->getMessage());
    errorResponse('Could not submit the profile link request.', 500);
}
