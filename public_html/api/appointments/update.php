<?php
/**
 * Appointments API - Update
 * 
 * POST /api/appointments/update.php
 */

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/../doctor_identity.php';
require_once __DIR__ . '/../appointment_central_service.php';

handleCors();
requireMethod('POST');

$user = requireAuth();
$input = getJsonInput();
$isPatient = ($user['session_type'] ?? '') === 'patient';
if ($isPatient) {
    $requestedStatus = (string)($input['status'] ?? '');
    if ($requestedStatus !== 'cancelled') {
        errorResponse('Patient accounts may only cancel their appointments.', 403);
    }
    unset($input['patient_id'], $input['doctor_id'], $input['appointment_date'], $input['appointment_time']);
} else {
    requirePermission('manage_appointments');
}

$id = (int)($input['id'] ?? 0);
if (!$id) {
    errorResponse('Appointment ID is required', 400);
}

try {
    $db = Database::getInstance();
    $db->beginTransaction();

    $existingStmt = $db->prepare('SELECT * FROM appointments WHERE id = :id FOR UPDATE');
    $existingStmt->execute([':id' => $id]);
    $existing = $existingStmt->fetch();
    if (!$existing) {
        errorResponse('Appointment not found', 404);
    }
    if (!empty($existing['patient_id'])) {
        requirePatientScope($user, (int) $existing['patient_id']);
    }
    if (($user['session_type'] ?? '') === 'user'
        && in_array((string) ($user['role'] ?? ''), doctorRoles(), true)) {
        $ownProfile = resolveDoctorProfileForUser($db, (int) ($user['id'] ?? 0));
        $appointmentProfileId = (int) ($existing['doctor_profile_id'] ?? 0);
        if (!$ownProfile || $appointmentProfileId !== (int) $ownProfile['id']) {
            errorResponse('Access denied. This appointment belongs to another doctor.', 403);
        }
        unset($input['doctor_profile_id'], $input['doctorId'], $input['doctor_id']);
    }
    if (!empty($input['patient_id'])) {
        requirePatientScope($user, (int) $input['patient_id']);
    }

    if (isset($input['status'])) {
        $oldStatus = (string) ($existing['status'] ?? 'scheduled');
        $newStatus = (string) $input['status'];
        $allowedTransitions = [
            'requested' => ['pending_confirmation', 'confirmed', 'cancelled', 'rejected'],
            'scheduled' => ['pending_confirmation', 'confirmed', 'checked_in', 'waiting', 'cancelled', 'rejected', 'rescheduled'],
            'pending_confirmation' => ['confirmed', 'cancelled', 'rejected', 'rescheduled'],
            'confirmed' => ['checked_in', 'waiting', 'cancelled', 'no_show', 'rescheduled'],
            'checked_in' => ['in_progress', 'cancelled', 'no_show'],
            'waiting' => ['in_progress', 'checked_in', 'cancelled', 'no_show'],
            'in_progress' => ['completed', 'cancelled'],
            'rescheduled' => ['pending_confirmation', 'confirmed', 'cancelled'],
        ];
        if ($oldStatus !== $newStatus
            && !in_array($newStatus, $allowedTransitions[$oldStatus] ?? [], true)) {
            errorResponse('Invalid appointment status transition.', 409);
        }
        $terminalStatuses = ['completed', 'cancelled', 'no_show'];
        if (in_array($oldStatus, $terminalStatuses, true) && $oldStatus !== $newStatus) {
            errorResponse('A terminal appointment status cannot be changed directly.', 409);
        }

        $effectiveDate = isset($input['appointment_date']) ? (string) $input['appointment_date'] : (string) ($existing['appointment_date'] ?? '');
        $effectiveTime = array_key_exists('appointment_time', $input) ? (string) $input['appointment_time'] : (string) ($existing['appointment_time'] ?? '');
        $effectiveDoctor = array_key_exists('doctor_id', $input) ? (int) $input['doctor_id'] : (int) ($existing['doctor_id'] ?? 0);
        if ($effectiveDoctor > 0 && $effectiveTime !== '' && ($effectiveDate !== '' || isset($input['appointment_date']))) {
            $conflict = $db->prepare(
                'SELECT id FROM appointments
                 WHERE id<>:id AND appointment_date=:date AND doctor_id=:doctor_id
                   AND appointment_time=:time
                   AND status NOT IN (\'cancelled\', \'no_show\', \'completed\')
                 LIMIT 1'
            );
            $conflict->execute([
                ':id' => $id,
                ':date' => $effectiveDate,
                ':doctor_id' => $effectiveDoctor,
                ':time' => $effectiveTime,
            ]);
            if ($conflict->fetchColumn()) {
                errorResponse('This doctor already has an appointment at the selected time.', 409);
            }
        }
        if ($newStatus === 'cancelled' && !hasPermission($user, 'cancel_appointment')
            && !hasPermission($user, 'manage_appointments')
            && !$isPatient) {
            errorResponse('You do not have permission to cancel appointments.', 403);
        }
        if ($newStatus === 'confirmed' && !hasPermission($user, 'confirm_appointment')
            && !hasPermission($user, 'manage_appointments')) {
            errorResponse('You do not have permission to confirm appointments.', 403);
        }
        if ($newStatus === 'completed'
            && !hasPermission($user, 'manage_appointments')) {
            errorResponse('Only authorized clinical staff may complete appointments.', 403);
        }
        if ($newStatus === 'rescheduled' && !hasPermission($user, 'reschedule_appointment')
            && !hasPermission($user, 'manage_appointments')) {
            errorResponse('You do not have permission to reschedule appointments.', 403);
        }
    }
    
    $updates = [];
    $params = [':id' => $id];

    if (!$isPatient
        && (isset($input['doctor_profile_id']) || isset($input['doctorId']) || isset($input['doctor_id']))) {
        $requestedCanonicalId = $input['doctor_profile_id'] ?? $input['doctorId'] ?? null;
        if ($requestedCanonicalId !== null) {
        $profile = requireDoctorAction(
            $db,
            $user,
            [
                'doctor_profile_id' => $requestedCanonicalId,
            ]
        );
        $legacyUserId = resolveLegacyUserIdForDoctorProfile($db, (int) $profile['id']);
        if ($legacyUserId !== null) {
            $input['doctor_id'] = $legacyUserId;
        }
        if (doctorIdentityTableColumnExists($db, 'appointments', 'doctor_profile_id')) {
            $updates[] = 'doctor_profile_id=:doctor_profile_id';
            $params[':doctor_profile_id'] = (int) $profile['id'];
        }
        } elseif (isset($input['doctor_id']) && (int) $input['doctor_id'] > 0) {
            $profile = resolveDoctorProfileForUser($db, (int) $input['doctor_id']);
            if (!$profile && doctorIdentityProfileColumnExists($db)) {
                errorResponse('The selected doctor account is not linked to a unique active doctor profile.', 422);
            }
            if ($profile && doctorIdentityTableColumnExists($db, 'appointments', 'doctor_profile_id')) {
                $updates[] = 'doctor_profile_id=:doctor_profile_id';
                $params[':doctor_profile_id'] = (int) $profile['id'];
            }
        }
    }
    
    // Validate status if provided
    if (isset($input['status'])) {
        $allowedStatuses = [
            'requested', 'scheduled', 'pending_confirmation', 'confirmed',
            'checked_in', 'waiting', 'in_progress', 'completed', 'cancelled',
            'no_show', 'rejected', 'rescheduled',
        ];
        if (!in_array($input['status'], $allowedStatuses)) {
            errorResponse('Invalid appointment status. Allowed: ' . implode(', ', $allowedStatuses), 400);
        }
    }
    
    $allowedFields = [
        'status' => 'status',
        'appointment_date' => 'appointment_date',
        'doctor_id' => 'doctor_id',
        'appointment_time' => 'appointment_time',
        'chief_complaint' => 'chief_complaint',
        'notes' => 'notes',
        'patient_id' => 'patient_id',
        'patient_name' => 'patient_name',
        'patient_phone' => 'patient_phone',
        'serial_number' => 'serial_number',
        'cancellation_reason' => 'cancellation_reason',
    ];
    
    // Validate status value if provided
    if (isset($input['status'])) {
        $allowedStatuses = [
            'requested', 'scheduled', 'pending_confirmation', 'confirmed',
            'checked_in', 'waiting', 'in_progress', 'completed', 'cancelled',
            'no_show', 'rejected', 'rescheduled',
        ];
        if (!in_array($input['status'], $allowedStatuses)) {
            errorResponse('Invalid appointment status. Allowed: ' . implode(', ', $allowedStatuses), 400);
        }
    }
    
    foreach ($allowedFields as $inputKey => $dbField) {
        if (isset($input[$inputKey])) {
            $updates[] = "$dbField = :$dbField";
            $params[":$dbField"] = $input[$inputKey];
        }
    }

    if (isset($input['status']) && $input['status'] === 'confirmed') {
        $updates[] = 'confirmed_at = NOW()';
    }
    if (isset($input['status']) && $input['status'] === 'cancelled') {
        $updates[] = 'cancelled_at = NOW()';
        if (!isset($input['cancellation_reason'])) {
            $params[':cancellation_reason'] = 'Cancelled by authorized staff';
            $updates[] = 'cancellation_reason = :cancellation_reason';
        }
    }
    
    if (empty($updates)) {
        errorResponse('No fields to update', 400);
    }
    
    $updates[] = 'updated_at = NOW()';
    $updateStr = implode(', ', $updates);
    
    $stmt = $db->prepare("UPDATE appointments SET $updateStr WHERE id = :id");
    $stmt->execute($params);
    
    if (isset($input['status'])) {
        transitionCentralAppointmentStatus(
            $db,
            $user,
            $id,
            (string) ($existing['status'] ?? 'scheduled'),
            (string) $input['status'],
            trim((string) ($input['change_reason'] ?? 'Status updated'))
        );
    }
    $db->commit();

    logAudit($user['id'], !empty($existing['patient_id']) ? (int)$existing['patient_id'] : null, 'update', 'appointment', $id);
    
    successResponse(null, 'Appointment updated successfully');
} catch (\Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Update appointment error: ' . $e->getMessage());
    errorResponse('Failed to update appointment', 500);
}
