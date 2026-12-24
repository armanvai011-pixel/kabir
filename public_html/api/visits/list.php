<?php
/**
 * List Visits API
 * 
 * GET /api/visits/list.php?patient_id=123&page=1&limit=20
 */

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/../doctor_identity.php';

handleCors();
requireMethod('GET');

$user = requireAuth();
$patientId = (int)getParam('patient_id', 0);

if (!$patientId) {
    errorResponse('Patient ID is required', 400);
}
requirePatientScope($user, $patientId);

$pagination = getPaginationParams();

try {
    $db = Database::getInstance();
    $visitWhere = 'v.patient_id = :patient_id';
    $visitParams = [':patient_id' => $patientId];
    if (($user['session_type'] ?? '') === 'user'
        && in_array((string) ($user['role'] ?? ''), doctorRoles(), true)) {
        $ownProfile = resolveDoctorProfileForUser($db, (int) ($user['id'] ?? 0));
        if (!$ownProfile) errorResponse('No unique active doctor profile is linked to this account.', 403);
        $ownership = [];
        if (doctorIdentityTableColumnExists($db, 'visits', 'responsible_doctor_profile_id')) {
            $ownership[] = 'v.responsible_doctor_profile_id=:own_profile_id';
            $visitParams[':own_profile_id'] = (int) $ownProfile['id'];
        }
        $legacyDoctorId = resolveLegacyUserIdForDoctorProfile($db, (int) $ownProfile['id']);
        if ($legacyDoctorId !== null) {
            $ownership[] = 'v.created_by=:own_doctor_id';
            $visitParams[':own_doctor_id'] = $legacyDoctorId;
        }
        if (!$ownership) errorResponse('No canonical visit doctor identity is available.', 500);
        $visitWhere .= ' AND (' . implode(' OR ', $ownership) . ')';
    }
    
    // Count total
    $countStmt = $db->prepare('SELECT COUNT(*) as total FROM visits v WHERE ' . $visitWhere);
    $countStmt->execute($visitParams);
    $total = (int)$countStmt->fetch()['total'];
    
    // Get visits
    $stmt = $db->prepare('
        SELECT v.*, u.full_name as doctor_name
        FROM visits v
        LEFT JOIN users u ON v.created_by = u.id
        WHERE ' . $visitWhere . '
        ORDER BY v.visit_date DESC, v.created_at DESC
        LIMIT :limit OFFSET :offset
    ');
    foreach ($visitParams as $key => $value) $stmt->bindValue($key, $value);
    $stmt->bindValue(':limit', $pagination['limit'], PDO::PARAM_INT);
    $stmt->bindValue(':offset', $pagination['offset'], PDO::PARAM_INT);
    $stmt->execute();
    
    $visits = $stmt->fetchAll();
    
    // Decode vital_signs JSON
    foreach ($visits as &$v) {
        $v['vital_signs'] = !empty($v['vital_signs']) ? json_decode($v['vital_signs'], true) : null;
        $responsible = canonicalDoctorFields(
            $db,
            null,
            $v['responsible_doctor_profile_id'] ?? null
        );
        $v['responsible_doctor_id'] = $responsible['doctor_id'];
        $v['created_by_user_id'] = isset($v['created_by']) ? (int) $v['created_by'] : null;
    }
    
    paginatedResponse($visits, $total, $pagination['page'], $pagination['limit']);
    
} catch (\Exception $e) {
    error_log('List visits error: ' . $e->getMessage());
    errorResponse('Failed to fetch visits', 500);
}
