<?php
require_once __DIR__ . '/link-common.php';
handleCors();
requireMethod('POST');
$admin = doctorProfileLinkAdmin();
requireCsrfToken();
$input = getJsonInput();
$action = strtolower(trim((string) ($input['action'] ?? '')));
$requestId = filter_var($input['request_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$profileId = filter_var($input['doctor_profile_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$note = trim((string) ($input['note'] ?? ''));
$actorAccountType = ($admin['session_type'] ?? '') === 'admin_content'
    ? 'admin_account'
    : 'user';
$actorUserId = $actorAccountType === 'user' ? (int) $admin['id'] : null;
$actorAccountId = (int) $admin['id'];
if (!in_array($action, ['approve', 'reject', 'unlink'], true)) {
    errorResponse('Invalid doctor profile link action.', 422);
}
if (in_array($action, ['approve', 'reject'], true) && $requestId === false) {
    errorResponse('A valid link request is required.', 422);
}
if ($action === 'unlink' && $profileId === false) {
    errorResponse('A valid doctor profile is required.', 422);
}

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    if ($action === 'unlink') {
        $profileStmt = $db->prepare(
            'SELECT id, user_id FROM doctor_profiles WHERE id=:id FOR UPDATE'
        );
        $profileStmt->execute([':id' => (int) $profileId]);
        $profile = $profileStmt->fetch(PDO::FETCH_ASSOC);
        if (!$profile || (int) ($profile['user_id'] ?? 0) < 1) {
            errorResponse('This doctor profile is not linked.', 409);
        }
        $oldUserId = (int) $profile['user_id'];
        $update = $db->prepare(
            'UPDATE doctor_profiles SET user_id=NULL, updated_by=:admin_id WHERE id=:id'
        );
        $update->execute([':admin_id' => (int) $admin['id'], ':id' => (int) $profileId]);
        $requestUpdate = $db->prepare(
            'UPDATE doctor_profile_link_requests
             SET status=\'revoked\', decided_by_user_id=:actor_user_id,
                 decided_by_account_type=:actor_account_type,
                 decided_by_account_id=:actor_account_id, decided_at=NOW(),
                 decision_note=:note
             WHERE doctor_profile_id=:profile_id AND status=\'approved\''
        );
        $requestUpdate->execute([
            ':actor_user_id' => $actorUserId,
            ':actor_account_type' => $actorAccountType,
            ':actor_account_id' => $actorAccountId,
            ':note' => $note !== '' ? $note : 'Link revoked by administrator.',
            ':profile_id' => (int) $profileId,
        ]);
        logAudit(
            $actorUserId,
            null,
            'doctor_profile_link_unlinked',
            'doctor_profile',
            (int) $profileId,
            ['user_id' => $oldUserId],
            ['user_id' => null, 'decision_note' => $note],
            (string) $admin['role'],
            $actorAccountType,
            $actorAccountId
        );
        $db->commit();
        successResponse(['doctor_profile_id' => (int) $profileId, 'status' => 'unlinked'], 'Doctor profile link removed. Historical appointments were preserved.');
    }

    $requestStmt = $db->prepare(
        'SELECT * FROM doctor_profile_link_requests WHERE id=:id FOR UPDATE'
    );
    $requestStmt->execute([':id' => (int) $requestId]);
    $request = $requestStmt->fetch(PDO::FETCH_ASSOC);
    if (!$request || (string) $request['status'] !== 'pending') {
        errorResponse('This link request is not pending.', 409);
    }
    $profileStmt = $db->prepare(
        'SELECT id, name, name_bn, user_id, account_email, status, suspended_at, archived_at, deleted_at
         FROM doctor_profiles WHERE id=:id FOR UPDATE'
    );
    $profileStmt->execute([':id' => (int) $request['doctor_profile_id']]);
    $profile = $profileStmt->fetch(PDO::FETCH_ASSOC);
    $userStmt = $db->prepare(
        'SELECT id, email, full_name, email_verified_at, role, is_active
         FROM users WHERE id=:id FOR UPDATE'
    );
    $userStmt->execute([':id' => (int) $request['requested_by_user_id']]);
    $user = $userStmt->fetch(PDO::FETCH_ASSOC);
    if (!$profile || !$user) {
        errorResponse('The requested profile or account no longer exists.', 404);
    }
    if (!empty($profile['deleted_at']) || !empty($profile['archived_at'])
        || !empty($profile['suspended_at'])
        || in_array((string) $profile['status'], ['draft', 'pending', 'unpublished', 'archived', 'trashed', 'suspended'], true)) {
        errorResponse('The requested doctor profile is unavailable.', 409);
    }
    if ($action === 'approve') {
        if (!empty($profile['user_id'])) {
            errorResponse('The doctor profile is already linked to another account.', 409);
        }
        if ((int) $user['is_active'] !== 1
            || !in_array((string) $user['role'], doctorRoles(), true)
            || empty($user['email_verified_at'])) {
            errorResponse('The requested account no longer satisfies the linking requirements.', 409);
        }
        $verifiedEmail = strtolower(trim((string) $user['email']));
        $profileEmail = strtolower(trim((string) ($profile['account_email'] ?? '')));
        if ($profileEmail === '' || $profileEmail !== $verifiedEmail
            || $verifiedEmail !== strtolower(trim((string) $request['requested_email']))) {
            errorResponse('The account email or profile private email no longer matches.', 409);
        }
        $conflict = $db->prepare(
            'SELECT id FROM doctor_profiles WHERE user_id=:user_id AND id<>:profile_id LIMIT 1'
        );
        $conflict->execute([
            ':user_id' => (int) $user['id'],
            ':profile_id' => (int) $profile['id'],
        ]);
        if ($conflict->fetchColumn()) {
            errorResponse('The account is already linked to another doctor profile.', 409);
        }
        $updateProfile = $db->prepare(
            'UPDATE doctor_profiles SET user_id=:user_id, updated_by=:admin_id WHERE id=:id'
        );
        $updateProfile->execute([
            ':user_id' => (int) $user['id'],
            ':admin_id' => (int) $admin['id'],
            ':id' => (int) $profile['id'],
        ]);
        $status = 'approved';
    } else {
        $status = 'rejected';
    }
    $updateRequest = $db->prepare(
        'UPDATE doctor_profile_link_requests
         SET status=:status, decided_by_user_id=:actor_user_id,
             decided_by_account_type=:actor_account_type,
             decided_by_account_id=:actor_account_id, decided_at=NOW(),
             decision_note=:note
         WHERE id=:id'
    );
    $updateRequest->execute([
        ':status' => $status,
        ':actor_user_id' => $actorUserId,
        ':actor_account_type' => $actorAccountType,
        ':actor_account_id' => $actorAccountId,
        ':note' => $note,
        ':id' => (int) $request['id'],
    ]);
    logAudit(
        $actorUserId,
        null,
        'doctor_profile_link_' . $status,
        'doctor_profile_link_request',
        (int) $request['id'],
        ['status' => 'pending'],
        ['status' => $status, 'doctor_profile_id' => (int) $profile['id'], 'decision_note' => $note],
        (string) $admin['role'],
        $actorAccountType,
        $actorAccountId
    );
    $db->commit();
    successResponse([
        'request_id' => (int) $request['id'],
        'doctor_profile_id' => (int) $profile['id'],
        'status' => $status,
    ], 'Doctor profile link request ' . $status . '.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    if ($e instanceof PDOException && (int) $e->getCode() === 23000) {
        errorResponse('The requested link conflicts with an existing profile link.', 409);
    }
    error_log('Doctor profile link action failed: ' . $e->getMessage());
    errorResponse('Could not update the doctor profile link.', 500);
}
