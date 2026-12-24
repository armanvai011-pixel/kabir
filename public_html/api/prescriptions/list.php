<?php
/**
 * List Prescriptions API
 * 
 * GET /api/prescriptions/list.php?patient_id=123
 */

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/../doctor_identity.php';

handleCors();
requireMethod('GET');

$user = requireAuth();
$patientId = (int)getParam('patient_id', 0);
$status = trim((string) getParam('status', ''));
$ownDrafts = filter_var(getParam('own_drafts', false), FILTER_VALIDATE_BOOLEAN);

if ($patientId) {
    requirePatientReadScope($user, $patientId, 'view_prescriptions');
} elseif ($status === '' && !$ownDrafts) {
    errorResponse('Patient ID or prescription filter is required', 400);
}

try {
    $db = Database::getInstance();
    $pagination = getPaginationParams();
    
    $where = [];
    $params = [];
    if ($patientId) {
        $where[] = 'p.patient_id = :patient_id';
        $params[':patient_id'] = $patientId;
    }
    if ($status !== '') {
        $where[] = 'p.status = :status';
        $params[':status'] = $status;
    }
    if ($ownDrafts) {
        $where[] = 'p.draft_owner_user_id = :owner_id';
        $params[':owner_id'] = $user['id'];
    }
    if (($user['session_type'] ?? '') === 'user'
        && in_array((string) ($user['role'] ?? ''), doctorRoles(), true)) {
        $ownProfile = resolveDoctorProfileForUser($db, (int) ($user['id'] ?? 0));
        if (!$ownProfile) errorResponse('No unique active doctor profile is linked to this account.', 403);
        $ownership = [];
        if (doctorIdentityTableColumnExists($db, 'prescriptions', 'prescribing_doctor_profile_id')) {
            $ownership[] = 'p.prescribing_doctor_profile_id=:own_profile_id';
            $params[':own_profile_id'] = (int) $ownProfile['id'];
        }
        if (doctorIdentityTableColumnExists($db, 'prescriptions', 'signing_doctor_profile_id')) {
            $ownership[] = 'p.signing_doctor_profile_id=:own_profile_id';
            $params[':own_profile_id'] = (int) $ownProfile['id'];
        }
        $legacyDoctorId = resolveLegacyUserIdForDoctorProfile($db, (int) $ownProfile['id']);
        if ($legacyDoctorId !== null) {
            $ownership[] = 'p.prescribed_by=:own_doctor_id';
            $ownership[] = 'p.signed_by=:own_doctor_id';
            $params[':own_doctor_id'] = $legacyDoctorId;
        }
        if (!$ownership) errorResponse('No canonical prescription doctor identity is available.', 500);
        $where[] = '(' . implode(' OR ', $ownership) . ')';
    }
    $search = trim((string)getParam('search', ''));
    if ($search !== '') {
        $where[] = '(p.diagnosis LIKE :search OR p.reference_number LIKE :search2 OR EXISTS (
            SELECT 1 FROM prescription_medications pm_search
            WHERE pm_search.prescription_id=p.id
              AND (pm_search.name LIKE :search3 OR pm_search.drug_name LIKE :search4)
        ))';
        $params[':search'] = "%$search%";
        $params[':search2'] = "%$search%";
        $params[':search3'] = "%$search%";
        $params[':search4'] = "%$search%";
    }
    $dateFrom = trim((string)getParam('date_from', getParam('from', '')));
    $dateTo = trim((string)getParam('date_to', getParam('to', '')));
    if ($dateFrom !== '') {
        $where[] = 'p.prescription_date >= :date_from';
        $params[':date_from'] = strlen($dateFrom) === 10 ? $dateFrom : str_replace('T',' ', $dateFrom);
    }
    if ($dateTo !== '') {
        $where[] = 'p.prescription_date <= :date_to';
        $params[':date_to'] = strlen($dateTo) === 10 ? $dateTo : str_replace('T',' ', $dateTo);
    }
    if (($user['session_type'] ?? '') === 'patient') {
        $where[] = "p.status IN ('issued','cancelled','superseded')";
    }

    $countStmt = $db->prepare('SELECT COUNT(*) FROM prescriptions p WHERE ' . implode(' AND ', $where));
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $stmt = $db->prepare('
        SELECT p.*, u.full_name as doctor_name,
               (SELECT JSON_ARRAYAGG(JSON_OBJECT(
                   "id", pm.id, "name", pm.name, "dose", pm.dose,
                   "frequency", pm.frequency, "duration", pm.duration,
                   "instructions", pm.instructions, "drug_form", pm.drug_form,
                   "route", pm.route, "is_prn", pm.is_prn,
                   "prn_condition", pm.prn_condition,
                   "iv_im_dose_format", pm.iv_im_dose_format,
                   "loading_dose", pm.loading_dose,
                   "maintenance_dose", pm.maintenance_dose,
                   "infusion_rate", pm.infusion_rate,
                   "infusion_unit", pm.infusion_unit,
                   "generic_name", pm.generic_name,
                   "strength", pm.strength,
                   "dose_unit", pm.dose_unit,
                   "quantity", pm.quantity,
                   "refill_count", pm.refill_count,
                   "timing_instructions", pm.timing_instructions,
                   "drug_name", pm.drug_name,
                   "is_controlled", pm.is_controlled,
                   "dispensed_as", pm.dispensed_as,
                   "substituted_brand", pm.substituted_brand,
                   "prescription_type", pm.prescription_type,
                   "sort_order", pm.sort_order
               ) ORDER BY pm.sort_order ASC)
               FROM prescription_medications pm WHERE pm.prescription_id = p.id) as medications
        FROM prescriptions p
        LEFT JOIN users u ON COALESCE(p.signed_by, p.prescribed_by, p.created_by) = u.id
        WHERE ' . implode(' AND ', $where) . '
        ORDER BY p.prescription_date DESC, p.created_at DESC
        LIMIT :limit OFFSET :offset
    ');
    foreach ($params as $key=>$value) $stmt->bindValue($key,$value);
    $stmt->bindValue(':limit',$pagination['limit'],PDO::PARAM_INT);
    $stmt->bindValue(':offset',$pagination['offset'],PDO::PARAM_INT);
    $stmt->execute();
    $prescriptions = $stmt->fetchAll();
    
    foreach ($prescriptions as &$rx) {
        $rx['medications'] = json_decode($rx['medications'] ?? '[]', true) ?: [];
        $prescribing = canonicalDoctorFields(
            $db,
            $rx['prescribed_by'] ?? null,
            $rx['prescribing_doctor_profile_id'] ?? null
        );
        $signing = canonicalDoctorFields(
            $db,
            $rx['signed_by'] ?? null,
            $rx['signing_doctor_profile_id'] ?? null
        );
        $rx['prescribing_doctor_id'] = $prescribing['doctor_id'];
        $rx['signing_doctor_id'] = $signing['doctor_id'];
        $rx['created_by_user_id'] = isset($rx['created_by']) ? (int) $rx['created_by'] : null;
    }
    
    paginatedResponse($prescriptions,$total,$pagination['page'],$pagination['limit']);
    
} catch (\Exception $e) {
    error_log('List prescriptions error: ' . $e->getMessage());
    errorResponse('Failed to fetch prescriptions', 500);
}
