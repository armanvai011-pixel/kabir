<?php
/**
 * Get Single Appointment API
 * 
 * GET /api/appointments/get.php?id=1
 */

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/../doctor_identity.php';

handleCors();
requireMethod('GET');

$user = requireAuth();
requirePermission('view_appointments');
$id = (int)($_GET['id'] ?? null);

if (!$id) {
    errorResponse('Appointment ID is required', 400);
}

try {
    $db = Database::getInstance();
    
    $stmt = $db->prepare('
        SELECT a.*, u.full_name as doctor_name, p.full_name as patient_name, p.phone as patient_phone
        FROM appointments a
        LEFT JOIN users u ON a.doctor_id = u.id
        LEFT JOIN patients p ON a.patient_id = p.id
        WHERE a.id = :id
    ');
    $stmt->execute([':id' => $id]);
    $appointment = $stmt->fetch();
    
    if (!$appointment) {
        errorResponse('Appointment not found', 404);
    }

    if (!empty($appointment['patient_id'])) {
        requirePatientReadScope($user, (int) $appointment['patient_id'], 'view_appointments');
    } elseif (($user['session_type'] ?? '') === 'patient') {
        errorResponse('Access denied. This appointment is not linked to your patient account.', 403);
    }
    if (($user['session_type'] ?? '') === 'user'
        && in_array((string) ($user['role'] ?? ''), doctorRoles(), true)) {
        $ownProfile = resolveDoctorProfileForUser($db, (int) ($user['id'] ?? 0));
        $appointmentProfileId = (int) ($appointment['doctor_profile_id'] ?? 0);
        if (!$ownProfile || $appointmentProfileId !== (int) $ownProfile['id']) {
            errorResponse('Access denied. This appointment belongs to another doctor.', 403);
        }
    }
    $appointment = array_merge(
        $appointment,
        canonicalDoctorFields(
            $db,
            $appointment['doctor_id'] ?? null,
            $appointment['doctor_profile_id'] ?? null
        )
    );
    
    successResponse($appointment);
    
} catch (\Exception $e) {
    error_log('Get appointment error: ' . $e->getMessage());
    errorResponse('Failed to fetch appointment', 500);
}
