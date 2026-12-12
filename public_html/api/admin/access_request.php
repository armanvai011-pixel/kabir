<?php
require_once __DIR__ . '/../../auth/middleware.php';

handleCors();
requireMethod('POST');
requireCsrfToken();
checkRateLimit('admin_access_request_' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 5, 900);

$input = getJsonInput();
$missing = validateRequired($input, ['username', 'password', 'display_name']);
if ($missing) {
    errorResponse('Missing required fields', 400, ['missing_fields' => $missing]);
}

$username = trim((string) $input['username']);
$displayName = trim((string) $input['display_name']);
$password = (string) $input['password'];
if (!preg_match('/^[a-zA-Z0-9._-]{3,100}$/', $username)) {
    errorResponse('Use 3-100 letters, numbers, dots, underscores or hyphens for username.', 422);
}
if ($displayName === '') {
    errorResponse('Display name is required.', 422);
}
$passwordError = validatePasswordStrength($password);
if ($passwordError) {
    errorResponse($passwordError, 422);
}

try {
    $db = Database::getInstance();
    $existing = $db->prepare(
        'SELECT id FROM admin_accounts WHERE username=:username
         UNION ALL
         SELECT id FROM admin_access_requests WHERE username=:username_request LIMIT 1'
    );
    $existing->execute([
        ':username' => $username,
        ':username_request' => $username,
    ]);
    if ($existing->fetchColumn()) {
        errorResponse('This administrator username is already in use or pending review.', 409);
    }

    $insert = $db->prepare(
        'INSERT INTO admin_access_requests
         (username, display_name, password_hash, requested_role, verification_notes, status)
         VALUES (:username, :display_name, :password_hash, :requested_role, :verification_notes, "pending")'
    );
    $insert->execute([
        ':username' => $username,
        ':display_name' => $displayName,
        ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
        ':requested_role' => trim((string) ($input['requested_role'] ?? '')),
        ':verification_notes' => trim((string) ($input['verification_notes'] ?? '')),
    ]);
    $requestId = (int) $db->lastInsertId();
    logAudit(null, null, 'request_admin_access', 'admin_access_request', $requestId, null, [
        'username' => $username,
        'status' => 'pending',
    ]);
    successResponse([
        'request_id' => $requestId,
        'status' => 'pending',
        'message' => 'Your administrator access request is pending Super Admin review.',
    ], 'Administrator access request submitted');
} catch (Throwable $e) {
    error_log('Admin access request failed: ' . $e->getMessage());
    errorResponse('Could not submit administrator access request.', 500);
}
