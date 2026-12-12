<?php
require_once __DIR__ . '/../../auth/middleware.php';

handleCors();
requireMethod('GET');
$admin = requirePermission('view_admins');
if (($admin['session_type'] ?? '') !== 'admin_content' || ($admin['role'] ?? '') !== 'super_admin') {
    errorResponse('Only the Super Admin can review administrator access requests.', 403);
}

try {
    $db = Database::getInstance();
    $rows = $db->query(
        'SELECT id, username, display_name, requested_role, verification_notes, status,
                rejection_reason, reviewed_by, reviewed_at, approved_admin_account_id, created_at
         FROM admin_access_requests
         ORDER BY created_at DESC'
    )->fetchAll(PDO::FETCH_ASSOC);
    successResponse(['requests' => $rows], 'Administrator access requests retrieved');
} catch (Throwable $e) {
    error_log('Admin access request list failed: ' . $e->getMessage());
    errorResponse('Could not retrieve administrator access requests.', 500);
}
