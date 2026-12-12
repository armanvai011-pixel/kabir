<?php
require_once __DIR__ . '/../../auth/middleware.php';

handleCors();
requireMethod('POST');
$admin = requirePermission('create_admin');
requireCsrfToken();
if (($admin['session_type'] ?? '') !== 'admin_content' || ($admin['role'] ?? '') !== 'super_admin') {
    errorResponse('Only the Super Admin can approve or reject administrator access requests.', 403);
}

$input = getJsonInput();
$missing = validateRequired($input, ['request_id', 'action']);
if ($missing) {
    errorResponse('Missing required fields', 400, ['missing_fields' => $missing]);
}
$requestId = (int) $input['request_id'];
$action = trim((string) $input['action']);
$roleSlug = trim((string) ($input['role_slug'] ?? ''));
if (!in_array($action, ['approve', 'reject'], true)) {
    errorResponse('Invalid access request action.', 422);
}

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $find = $db->prepare(
        'SELECT * FROM admin_access_requests WHERE id=:id FOR UPDATE'
    );
    $find->execute([':id' => $requestId]);
    $request = $find->fetch(PDO::FETCH_ASSOC);
    if (!$request) {
        errorResponse('Administrator access request not found.', 404);
    }
    if ($request['status'] !== 'pending') {
        errorResponse('This administrator access request is no longer pending.', 409);
    }

    if ($action === 'reject') {
        $reason = trim((string) ($input['reason'] ?? ''));
        $db->prepare(
            'UPDATE admin_access_requests
             SET status="rejected", rejection_reason=:reason, reviewed_by=:reviewed_by,
                 reviewed_at=NOW(), updated_at=NOW()
             WHERE id=:id'
        )->execute([
            ':reason' => $reason !== '' ? $reason : null,
            ':reviewed_by' => (int) $admin['id'],
            ':id' => $requestId,
        ]);
        logAudit((int) $admin['id'], null, 'reject_admin_access', 'admin_access_request', $requestId, null, [
            'status' => 'rejected',
            'reason' => $reason,
        ]);
        $db->commit();
        successResponse(['request_id' => $requestId, 'status' => 'rejected'], 'Administrator access request rejected');
    }

    $allowedRoleSlugs = ['system_admin', 'admin', 'content_admin', 'appointment_admin', 'finance_admin', 'medical_education_admin'];
    if (!in_array($roleSlug, $allowedRoleSlugs, true)) {
        errorResponse('Select an approved administrator role; Super Admin cannot be assigned from this workflow.', 422);
    }
    $role = $db->prepare('SELECT id FROM admin_roles WHERE slug=:slug AND is_active=1 LIMIT 1');
    $role->execute([':slug' => $roleSlug]);
    $roleId = (int) $role->fetchColumn();
    if ($roleId < 1) {
        errorResponse('The selected administrator role does not exist.', 422);
    }

    $existingAdmin = $db->prepare('SELECT id FROM admin_accounts WHERE username=:username LIMIT 1');
    $existingAdmin->execute([':username' => $request['username']]);
    if ($existingAdmin->fetchColumn()) {
        errorResponse('An administrator account already exists for this request.', 409);
    }

    $insert = $db->prepare(
        'INSERT INTO admin_accounts
         (username, password_hash, display_name, is_active, approval_status, approved_by, approved_at, created_by)
         VALUES (:username, :password_hash, :display_name, 1, "approved", :approved_by, NOW(), :created_by)'
    );
    $insert->execute([
        ':username' => $request['username'],
        ':password_hash' => $request['password_hash'],
        ':display_name' => $request['display_name'],
        ':approved_by' => (int) $admin['id'],
        ':created_by' => (int) $admin['id'],
    ]);
    $accountId = (int) $db->lastInsertId();
    $db->prepare(
        'INSERT INTO admin_account_roles (account_type, account_id, role_id, created_by)
         VALUES ("admin_account", :account_id, :role_id, :created_by)'
    )->execute([
        ':account_id' => $accountId,
        ':role_id' => $roleId,
        ':created_by' => (int) $admin['id'],
    ]);
    $db->prepare(
        'UPDATE admin_access_requests
         SET status="approved", reviewed_by=:reviewed_by, reviewed_at=NOW(),
             approved_admin_account_id=:account_id, updated_at=NOW()
         WHERE id=:id'
    )->execute([
        ':reviewed_by' => (int) $admin['id'],
        ':account_id' => $accountId,
        ':id' => $requestId,
    ]);
    logAudit((int) $admin['id'], null, 'approve_admin_access', 'admin_access_request', $requestId, null, [
        'status' => 'approved',
        'account_id' => $accountId,
        'role_slug' => $roleSlug,
    ]);
    $db->commit();
    successResponse([
        'request_id' => $requestId,
        'account_id' => $accountId,
        'role_slug' => $roleSlug,
        'status' => 'approved',
    ], 'Administrator access request approved');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log('Admin access request action failed: ' . $e->getMessage());
    errorResponse('Could not process administrator access request.', 500);
}
