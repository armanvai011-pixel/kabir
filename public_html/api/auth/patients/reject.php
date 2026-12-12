<?php
/**
 * Reject Patient Login API
 * 
 * POST /api/auth/patients/reject.php
 * Headers: Authorization: Bearer <staff-token>
 * Body: { "patient_login_id": 123 }
 */

require_once __DIR__ . '/../../database.php';
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../middleware.php';

handleCors();
requireMethod('POST');

$user = requireAuth();
$canApprove = hasPermission($user, 'manage_patient_accounts');
if (($user['session_type'] ?? '') === 'user'
    && in_array($user['role'] ?? '', doctorRoles(), true)
    && $canApprove) {
    $canApprove = true;
}
if (!$canApprove) {
    errorResponse('Access denied. You cannot reject patient accounts.',403);
}

$input = getJsonInput();
$missing = validateRequired($input, ['patient_login_id']);
if ($missing) {
    errorResponse('Missing required fields', 400, ['missing_fields' => $missing]);
}

$patientLoginId = (int)$input['patient_login_id'];

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    
    $stmt = $db->prepare('
        SELECT pl.*, p.full_name, p.register_number 
        FROM patient_login pl
        JOIN patients p ON pl.patient_id = p.id
        WHERE pl.id = :id
        FOR UPDATE
        LIMIT 1
    ');
    $stmt->execute([':id' => $patientLoginId]);
    $patientLogin = $stmt->fetch();
    
    if (!$patientLogin) {
        errorResponse('Patient login record not found', 404);
    }
    
    if ($patientLogin['status'] !== 'pending') {
        errorResponse('Patient is not in pending status. Current status: ' . $patientLogin['status'], 400);
    }
    
    // Reject
    $reason = trim((string) ($input['reason'] ?? ''));
    $legacyApprovedBy = ($user['session_type'] ?? '') === 'user' ? (int) $user['id'] : null;
    $stmt = $db->prepare(
        'UPDATE patient_login SET status="rejected", approved_by=:approved_by,
         approved_by_account_type=:account_type, approved_by_account_id=:account_id,
         approved_at=NOW(), rejection_reason=:reason WHERE id=:id'
    );
    $stmt->execute([
        ':approved_by' => $legacyApprovedBy,
        ':account_type' => (string) ($user['session_type'] ?? ''),
        ':account_id' => (int) $user['id'],
        ':reason' => $reason !== '' ? $reason : null,
        ':id' => $patientLoginId,
    ]);
    logAudit((int) $user['id'], (int) $patientLogin['patient_id'], 'reject', 'patient_login', $patientLoginId, ['status' => 'pending'], ['status' => 'rejected']);
    $db->commit();
    successResponse([
        'patient_login_id' => $patientLoginId,
        'patient_name' => $patientLogin['full_name'],
        'register_number' => $patientLogin['register_number'],
        'status' => 'rejected',
    ], 'Patient rejected successfully');
    
} catch (\Throwable $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log('Patient rejection error: ' . $e->getMessage());
    errorResponse('Failed to reject patient', 500);
}
