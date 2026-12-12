<?php
/**
 * Approve a pending staff/doctor registration.
 */
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/middleware.php';

handleCors();
requireMethod('POST');
$admin = requirePermission('manage_users');
requireCsrfToken();

$input = getJsonInput();
$missing = validateRequired($input, ['user_id']);
if ($missing) errorResponse('Missing required fields', 400, ['missing_fields'=>$missing]);
$targetUserId = (int) $input['user_id'];
$newRole = trim((string) ($input['role'] ?? ''));

try {
    ensureUsersSchema(Database::getInstance());
    $db = Database::getInstance();
    $db->beginTransaction();
    $find = $db->prepare('SELECT id,email,full_name,role,registration_status FROM users WHERE id=:id FOR UPDATE');
    $find->execute([':id'=>$targetUserId]);
    $target = $find->fetch();
    if (!$target) errorResponse('User not found', 404);
    if ($target['registration_status'] !== 'pending') {
        errorResponse('User is not pending approval. Current status: '.$target['registration_status'], 409);
    }

    $role = $newRole !== '' ? $newRole : (string) $target['role'];
    if (!in_array($role, staffRoles(), true)) errorResponse('Invalid role', 422);
    if ($role === 'admin') errorResponse('Admin role cannot be assigned by the approval workflow.',403);

    $update = $db->prepare(
        "UPDATE users SET registration_status='approved', approval_status='approved', is_active=1,
         approved_by=:approved_by, approved_at=NOW(), role=:role, actual_role=:role, updated_at=NOW() WHERE id=:id"
    );
    $update->execute([':approved_by'=>(int)$admin['id'],':role'=>$role,':id'=>$targetUserId]);
    if ($update->rowCount() !== 1) errorResponse('Approval did not persist.',500);
    $roleRow=$db->prepare('SELECT id FROM admin_roles WHERE slug=:slug LIMIT 1');
    $roleRow->execute([':slug'=>$role]);
    $roleId=(int)$roleRow->fetchColumn();
    if($roleId>0){
        $db->prepare('DELETE FROM user_roles WHERE user_id=:user_id')
            ->execute([':user_id'=>$targetUserId]);
        $db->prepare('INSERT IGNORE INTO user_roles (user_id,role_id,assigned_by) VALUES (:user_id,:role_id,:assigned_by)')
            ->execute([':user_id'=>$targetUserId,':role_id'=>$roleId,':assigned_by'=>(int)$admin['id']]);
    }

    logAudit((int)$admin['id'],null,'approve','user',$targetUserId,
        ['registration_status'=>$target['registration_status'],'role'=>$target['role']],
        ['registration_status'=>'approved','role'=>$role,'is_active'=>true,'approved_by'=>(int)$admin['id']]
    );
    $db->commit();
    successResponse([
        'user_id'=>$targetUserId,
        'email'=>$target['email'],
        'full_name'=>$target['full_name'],
        'role'=>$role,
        'status'=>'approved',
    ], 'Account approved successfully');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Approval error: '.$e->getMessage());
    errorResponse('Failed to approve account',500);
}
