<?php
/**
 * Shared appointment creation service.
 *
 * All appointment entry points should call createCentralAppointment().
 * Legacy appointment rows remain compatible through doctor_id.
 */

require_once __DIR__ . '/doctor_identity.php';

function transitionCentralAppointmentStatus(
    PDO $db,
    array $actor,
    int $appointmentId,
    string $oldStatus,
    string $newStatus,
    string $reason = 'Status updated'
): void
{
    $allowedTransitions = [
        'requested' => ['pending_confirmation', 'confirmed', 'cancelled', 'rejected'],
        'scheduled' => ['pending_confirmation', 'confirmed', 'checked_in', 'waiting', 'cancelled', 'rejected', 'rescheduled', 'completed', 'no_show'],
        'pending_confirmation' => ['confirmed', 'cancelled', 'rejected', 'rescheduled'],
        'confirmed' => ['checked_in', 'waiting', 'cancelled', 'no_show', 'rescheduled', 'completed'],
        'checked_in' => ['in_progress', 'cancelled', 'no_show', 'completed'],
        'waiting' => ['in_progress', 'checked_in', 'cancelled', 'no_show', 'completed'],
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

    $history = $db->prepare(
        'INSERT INTO appointment_status_history '
        . '(appointment_id, old_status, new_status, changed_by, change_reason) '
        . 'VALUES (:appointment_id, :old_status, :new_status, :changed_by, :reason)'
    );
    $history->execute([
        ':appointment_id' => $appointmentId,
        ':old_status' => $oldStatus,
        ':new_status' => $newStatus,
        ':changed_by' => isset($actor['id']) ? (int) $actor['id'] : null,
        ':reason' => $reason,
    ]);
}

function appointmentTableColumnExists(PDO $db, string $column): bool
{
    return doctorIdentityTableColumnExists($db, 'appointments', $column);
}

function resolveActiveBookingDoctor(PDO $db, mixed $doctorProfileId): array
{
    $id = filter_var($doctorProfileId, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1],
    ]);
    if ($id === false) {
        errorResponse('A valid doctor profile ID is required.', 422);
    }
    $profile = resolveDoctorProfile($db, (int) $id);
    if (!$profile) {
        errorResponse('The selected doctor is unavailable or unpublished.', 422);
    }
    if ((int) ($profile['suspended_at'] ? 1 : 0) === 1
        || in_array((string) ($profile['status'] ?? ''), ['draft', 'pending', 'unpublished', 'suspended', 'archived', 'trashed'], true)) {
        errorResponse('The selected doctor is unavailable for booking.', 422);
    }
    return $profile;
}

function resolveVerifiedPublicPatient(PDO $db, string $name, string $phone): ?int
{
    $normalized = preg_replace('/\D+/', '', $phone) ?: '';
    $national = strlen($normalized) === 11 && str_starts_with($normalized, '0')
        ? substr($normalized, 1)
        : $normalized;

    $stmt = $db->prepare(
        'SELECT id, full_name FROM patients '
        . 'WHERE phone=:exact OR phone=:national LIMIT 3'
    );
    $stmt->execute([
        ':exact' => $normalized,
        ':national' => $national,
    ]);
    $matches = $stmt->fetchAll(PDO::FETCH_ASSOC);
    if (count($matches) !== 1) return null;

    $storedName = mb_strtolower(trim((string) ($matches[0]['full_name'] ?? '')));
    $submittedName = mb_strtolower(trim($name));
    if ($storedName !== '' && $submittedName !== '' && $storedName !== $submittedName) {
        return null;
    }
    return (int) $matches[0]['id'];
}

function registerPublicPatient(PDO $db, string $name, string $phone): int
{
    $normalized = preg_replace('/\D+/', '', $phone) ?: '';
    $national = strlen($normalized) === 11 && str_starts_with($normalized, '0')
        ? substr($normalized, 1)
        : $normalized;
    $existing = $db->prepare(
        'SELECT id, full_name FROM patients '
        . 'WHERE phone=:exact OR phone=:national LIMIT 3 FOR UPDATE'
    );
    $existing->execute([
        ':exact' => $normalized,
        ':national' => $national,
    ]);
    $matches = $existing->fetchAll(PDO::FETCH_ASSOC);
    if (count($matches) > 1) {
        errorResponse('Patient identity is ambiguous. Please verify the registration number.', 409);
    }
    if (count($matches) === 1) {
        $storedName = mb_strtolower(trim((string) ($matches[0]['full_name'] ?? '')));
        $submittedName = mb_strtolower(trim($name));
        if ($storedName !== '' && $submittedName !== '' && $storedName !== $submittedName) {
            errorResponse('The supplied name does not match the existing patient record.', 409);
        }
        return (int) $matches[0]['id'];
    }

    $year = date('Y');
    $month = date('m');
    $countStmt = $db->prepare(
        'SELECT COUNT(*) FROM patients WHERE YEAR(created_at)=:year FOR UPDATE'
    );
    $countStmt->execute([':year' => (int) $year]);
    $registerNumber = sprintf(
        'REG-%s%s-%04d',
        $year,
        $month,
        ((int) $countStmt->fetchColumn()) + 1
    );
    $stmt = $db->prepare(
        'INSERT INTO patients '
        . '(register_number, full_name, phone, patient_type, registration_complete, created_at) '
        . 'VALUES (:register_number, :full_name, :phone, \'outdoor\', 0, NOW())'
    );
    $stmt->execute([
        ':register_number' => $registerNumber,
        ':full_name' => trim($name),
        ':phone' => $normalized,
    ]);
    return (int) $db->lastInsertId();
}

function validateCentralAppointmentSchedule(PDO $db, int $doctorProfileId, string $date, string $time, mixed $chamberId): void
{
    if (!doctorIdentityTableExists($db, 'doctor_schedules')) {
        return;
    }

    $weekday = (int) date('w', strtotime($date));
    if (doctorIdentityTableExists($db, 'doctor_schedule_exceptions')) {
        $exceptionStmt = $db->prepare(
            'SELECT exception_type FROM doctor_schedule_exceptions '
            . 'WHERE doctor_profile_id=:doctor_profile_id '
            . 'AND exception_date=:appointment_date '
            . 'AND (chamber_id IS NULL OR chamber_id=:chamber_id)'
            . 'AND (start_time IS NULL OR start_time<=:appointment_time)'
            . 'AND (end_time IS NULL OR end_time>:appointment_time)'
            . ' LIMIT 1'
        );
        $exceptionStmt->execute([
            ':doctor_profile_id' => $doctorProfileId,
            ':appointment_date' => $date,
            ':appointment_time' => $time,
            ':chamber_id' => $chamberId !== null ? (int) $chamberId : 0,
        ]);
        $exception = $exceptionStmt->fetchColumn();
        if ($exception) {
            errorResponse('The doctor is unavailable on the selected date.', 422);
        }
    }

    $scheduleStmt = $db->prepare(
        'SELECT COUNT(*) FROM doctor_schedules '
        . 'WHERE doctor_profile_id=:doctor_profile_id '
        . 'AND is_active=1 '
        . 'AND availability_status=\'available\' '
        . 'AND weekday=:weekday '
        . 'AND (effective_start_date IS NULL OR effective_start_date<=:appointment_date) '
        . 'AND (effective_end_date IS NULL OR effective_end_date>=:appointment_date)'
    );
    $scheduleStmt->execute([
        ':doctor_profile_id' => $doctorProfileId,
        ':weekday' => $weekday,
        ':appointment_date' => $date,
    ]);
    $scheduleCount = (int) $scheduleStmt->fetchColumn();
    if ($scheduleCount < 1) {
        return;
    }

    $timeMatch = $db->prepare(
        'SELECT COUNT(*) FROM doctor_schedules '
        . 'WHERE doctor_profile_id=:doctor_profile_id '
        . 'AND is_active=1 AND availability_status=\'available\' '
        . 'AND weekday=:weekday '
        . 'AND start_time<=:appointment_time AND end_time>:appointment_time '
        . 'AND (effective_start_date IS NULL OR effective_start_date<=:appointment_date) '
        . 'AND (effective_end_date IS NULL OR effective_end_date>=:appointment_date)'
        . ' AND (:chamber_id=0 OR chamber_id IS NULL OR chamber_id=:chamber_id)'
    );
    $timeMatch->execute([
        ':doctor_profile_id' => $doctorProfileId,
        ':weekday' => $weekday,
        ':appointment_time' => $time,
        ':appointment_date' => $date,
        ':chamber_id' => $chamberId !== null ? (int) $chamberId : 0,
    ]);
    if ((int) $timeMatch->fetchColumn() < 1) {
        errorResponse('The selected time is outside the doctor schedule.', 422);
    }

    $capacityStmt = $db->prepare(
        'SELECT session_capacity, booking_limit FROM doctor_schedules '
        . 'WHERE doctor_profile_id=:doctor_profile_id '
        . 'AND is_active=1 AND availability_status=\'available\' '
        . 'AND weekday=:weekday '
        . 'AND start_time<=:appointment_time AND end_time>:appointment_time '
        . 'AND (effective_start_date IS NULL OR effective_start_date<=:appointment_date) '
        . 'AND (effective_end_date IS NULL OR effective_end_date>=:appointment_date)'
        . ' AND (:chamber_id=0 OR chamber_id IS NULL OR chamber_id=:chamber_id)'
    );
    $capacityStmt->execute([
        ':doctor_profile_id' => $doctorProfileId,
        ':weekday' => $weekday,
        ':appointment_time' => $time,
        ':appointment_date' => $date,
        ':chamber_id' => $chamberId !== null ? (int) $chamberId : 0,
    ]);
    $schedules = $capacityStmt->fetchAll(PDO::FETCH_ASSOC);
    if ($schedules) {
        $capacity = max(array_map(
            static fn(array $schedule): int => max(1, (int) ($schedule['session_capacity'] ?? 1)),
            $schedules
        ));
        $bookedStmt = $db->prepare(
            'SELECT COUNT(*) FROM appointments '
            . 'WHERE doctor_profile_id=:doctor_profile_id '
            . 'AND appointment_date=:appointment_date '
            . 'AND appointment_time=:appointment_time '
            . 'AND status NOT IN (\'cancelled\', \'no_show\', \'completed\')'
        );
        $bookedStmt->execute([
            ':doctor_profile_id' => $doctorProfileId,
            ':appointment_date' => $date,
            ':appointment_time' => $time,
        ]);
        if ((int) $bookedStmt->fetchColumn() >= $capacity) {
            errorResponse('This appointment session is at capacity.', 409);
        }
    }
}

function centralAppointmentInitialStatuses(): array
{
    return [
        'requested',
        'scheduled',
        'pending_confirmation',
        'confirmed',
        'checked_in',
        'waiting',
        'in_progress',
    ];
}

function createCentralAppointment(PDO $db, array $actor, array $input): array
{
    $bookingType = trim((string) ($input['booking_type'] ?? $input['bookingType'] ?? 'chamber'));
    if (!in_array($bookingType, ['chamber', 'regular'], true)) {
        errorResponse('Invalid appointment booking type.', 422);
    }

    $doctorProfileId = filter_var(
        $input['doctor_profile_id'] ?? $input['doctorProfileId'] ?? null,
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1]]
    );
    if ($doctorProfileId === false || $doctorProfileId === null) {
        errorResponse('A canonical doctor_profile_id is required.', 422);
    }
    $doctorProfile = resolveActiveBookingDoctor($db, $doctorProfileId);
    $actorUserId = (int) ($actor['id'] ?? 0);
    if ($actorUserId > 0) {
        requireDoctorAction($db, $actor, ['doctor_profile_id' => (int) $doctorProfile['id']]);
    }

    $patientId = (int) (
        $input['patient_id'] ?? $input['patientId'] ?? 0
    );
    $publicName = trim((string) ($input['patient_name'] ?? $input['patientName'] ?? ''));
    $publicPhone = trim((string) ($input['patient_phone'] ?? $input['patientPhone'] ?? ''));

    if ($patientId > 0) {
        $patientStmt = $db->prepare('SELECT id FROM patients WHERE id=:id LIMIT 1');
        $patientStmt->execute([':id' => $patientId]);
        if (!$patientStmt->fetchColumn()) {
            errorResponse('The selected patient identity is invalid.', 422);
        }
    } elseif ($publicName === '' || $publicPhone === '') {
        errorResponse('A verified patient identity or public patient name and phone are required.', 422);
    }

    $appointmentDate = trim((string) (
        $input['appointment_date'] ?? $input['appointmentDate'] ?? ''
    ));
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $appointmentDate);
    $dateErrors = DateTimeImmutable::getLastErrors();
    if (!$date
        || $date->format('Y-m-d') !== $appointmentDate
        || ($dateErrors !== false && ($dateErrors['warning_count'] || $dateErrors['error_count']))
        || $appointmentDate < date('Y-m-d')) {
        errorResponse('Choose a valid future appointment date.', 422);
    }

    $appointmentTime = trim((string) (
        $input['appointment_time'] ?? $input['appointmentTime'] ?? ''
    ));
    if ($appointmentTime !== '' && !preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $appointmentTime)) {
        errorResponse('Enter a valid appointment time.', 422);
    }
    $chamberId = filter_var(
        $input['chamber_id'] ?? $input['chamberId'] ?? null,
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1]]
    );
    if ($chamberId === false) {
        $chamberId = null;
    }
    if ($chamberId !== null) {
        $chamberStmt = $db->prepare(
            'SELECT id,name_en,name_bn,address_en,address_bn '
            . 'WHERE id=:id AND doctor_profile_id=:doctor_profile_id '
            . 'AND is_active=1 LIMIT 1'
        );
        $chamberStmt->execute([
            ':id' => (int) $chamberId,
            ':doctor_profile_id' => (int) $doctorProfile['id'],
        ]);
        $chamberRow = $chamberStmt->fetch(PDO::FETCH_ASSOC);
        if (!$chamberRow) {
            errorResponse('The selected chamber is not available for this doctor.', 422);
        }
    }
    if ($appointmentTime !== '') {
        validateCentralAppointmentSchedule(
            $db,
            (int) $doctorProfile['id'],
            $appointmentDate,
            $appointmentTime,
            $chamberId
        );
    }

    $bookingSource = trim((string) (
        $input['booking_source'] ?? $input['bookingSource'] ?? 'homepage'
    ));
    $allowedSources = ['homepage', 'doctor_portal', 'reception_portal', 'patient_portal', 'staff', 'referral'];
    if (!in_array($bookingSource, $allowedSources, true)) {
        errorResponse('Invalid booking source.', 422);
    }

    $status = strtolower(trim((string) (
        $input['status'] ?? 'scheduled'
    )));
    if (!in_array($status, centralAppointmentInitialStatuses(), true)) {
        errorResponse('Invalid initial appointment status.', 422);
    }

    $db->beginTransaction();
    if ($patientId < 1 && $publicName !== '' && $publicPhone !== '') {
        $patientId = registerPublicPatient($db, $publicName, $publicPhone);
    }

    $slotLockKey = sprintf(
        'appointment:%d:%s:%s',
        (int) $doctorProfile['id'],
        $appointmentDate,
        $appointmentTime !== '' ? $appointmentTime : 'unscheduled'
    );
    $slotLock = $db->prepare('SELECT GET_LOCK(:lock_key, 10)');
    $slotLock->execute([':lock_key' => $slotLockKey]);
    $slotLockAcquired = (int) $slotLock->fetchColumn() === 1;
    if (!$slotLockAcquired) {
        $db->rollBack();
        errorResponse('The selected slot is temporarily unavailable. Please try again.', 409);
    }

    $legacyDoctorId = resolveLegacyUserIdForDoctorProfile($db, (int) $doctorProfile['id']);

    $idempotencyKey = trim((string) (
        $input['idempotency_key'] ?? $input['idempotencyKey'] ?? ''
    ));
    if ($idempotencyKey !== '' && appointmentTableColumnExists($db, 'idempotency_key')) {
        $existing = $db->prepare(
            'SELECT id, request_number, serial_number, patient_id '
            . 'FROM appointments '
            . 'WHERE idempotency_key=:key '
            . 'AND patient_id=:patient_id '
            . 'AND doctor_profile_id=:doctor_profile_id '
            . 'AND appointment_date=:appointment_date '
            . 'AND COALESCE(appointment_time, \'\')=:appointment_time '
            . 'LIMIT 1'
        );
        $existing->execute([
            ':key' => $idempotencyKey,
            ':patient_id' => $patientId > 0 ? $patientId : null,
            ':doctor_profile_id' => (int) $doctorProfile['id'],
            ':appointment_date' => $appointmentDate,
            ':appointment_time' => $appointmentTime,
        ]);
        $duplicate = $existing->fetch(PDO::FETCH_ASSOC);
        if ($duplicate) {
            $db->commit();
            $db->prepare('SELECT RELEASE_LOCK(:lock_key)')
                ->execute([':lock_key' => $slotLockKey]);
            return [
                'appointment_id' => (int) $duplicate['id'],
                'id' => (int) $duplicate['id'],
                'request_number' => $duplicate['request_number'],
                'serial_number' => (int) $duplicate['serial_number'],
                'patient_id' => $duplicate['patient_id'] !== null ? (int) $duplicate['patient_id'] : null,
                'doctor_profile_id' => (int) $doctorProfile['id'],
                'duplicate' => true,
            ];
        }
    }

    if ($appointmentTime !== '' && $legacyDoctorId !== null) {
        $conflict = $db->prepare(
            'SELECT id FROM appointments
             WHERE appointment_date=:date
               AND (doctor_id=:doctor_id OR doctor_profile_id=:doctor_profile_id)
               AND appointment_time=:time
               AND status NOT IN (\'cancelled\', \'no_show\', \'completed\')
             LIMIT 1'
        );
        $conflictParams = [
            ':date' => $appointmentDate,
            ':doctor_id' => $legacyDoctorId,
            ':doctor_profile_id' => (int) $doctorProfile['id'],
            ':time' => $appointmentTime,
        ];
        $conflict->execute($conflictParams);
    } elseif ($appointmentTime !== '') {
        $conflict = $db->prepare(
            'SELECT id FROM appointments
             WHERE appointment_date=:date
               AND doctor_profile_id=:doctor_profile_id
               AND appointment_time=:time
               AND status NOT IN (\'cancelled\', \'no_show\', \'completed\')
             LIMIT 1'
        );
        $conflict->execute([
            ':date' => $appointmentDate,
            ':doctor_profile_id' => (int) $doctorProfile['id'],
            ':time' => $appointmentTime,
        ]);
    } else {
        $conflict = null;
    }
    if (isset($conflict) && $conflict && $conflict->fetchColumn()) {
        $db->rollBack();
        $db->prepare('SELECT RELEASE_LOCK(:lock_key)')
            ->execute([':lock_key' => $slotLockKey]);
        errorResponse('This doctor already has an appointment at the selected time.', 409);
    }

    $month = date('Ym');
    $sequence = $db->prepare(
        'INSERT INTO appointment_number_sequences (sequence_month, last_number) '
        . 'VALUES (:month, 1) ON DUPLICATE KEY UPDATE last_number=last_number+1'
    );
    $sequence->execute([':month' => $month]);
    $sequenceRead = $db->prepare(
        'SELECT last_number FROM appointment_number_sequences WHERE sequence_month=:month'
    );
    $sequenceRead->execute([':month' => $month]);
    $requestNumber = sprintf('APT-%s-%06d', $month, (int) $sequenceRead->fetchColumn());

    $serialStmt = $db->prepare(
        'SELECT COALESCE(MAX(serial_number), 0)+1 AS next_serial '
        . 'FROM appointments '
        . 'WHERE appointment_date=:date AND doctor_profile_id=:doctor_profile_id '
        . 'FOR UPDATE'
    );
    if (!appointmentTableColumnExists($db, 'doctor_profile_id')) {
        $serialStmt = $db->prepare(
            'SELECT COALESCE(MAX(serial_number), 0)+1 AS next_serial '
            . 'FROM appointments '
            . 'WHERE appointment_date=:date AND doctor_id=:doctor_id '
            . 'FOR UPDATE'
        );
        $serialStmt->execute([
            ':date' => $appointmentDate,
            ':doctor_id' => $legacyDoctorId,
        ]);
    } else {
        $serialStmt->execute([
            ':date' => $appointmentDate,
            ':doctor_profile_id' => (int) $doctorProfile['id'],
        ]);
    }
    $serialNumber = (int) $serialStmt->fetchColumn();

    $reason = trim((string) (
        $input['reason'] ?? $input['chief_complaint'] ?? ''
    ));
    $appointmentType = strtolower(trim((string) (
        $input['type'] ?? $input['appointment_type'] ?? 'regular'
    )));
    $allowedTypes = ['regular', 'emergency', 'follow-up', 'consultation'];
    if (!in_array($appointmentType, $allowedTypes, true)) {
        $db->rollBack();
        errorResponse('Invalid appointment type.', 422);
    }
    $chamber = trim((string) (
        $input['chamber'] ?? $input['chamber_name'] ?? ''
    ));
    if ($chamberId !== null) {
        $chamberStmt = $db->prepare(
            'SELECT name_en,name_bn,address_en,address_bn '
            . 'FROM doctor_chambers '
            . 'WHERE id=:id AND doctor_profile_id=:doctor_profile_id '
            . 'AND is_active=1 LIMIT 1'
        );
        $chamberStmt->execute([
            ':id' => (int) $chamberId,
            ':doctor_profile_id' => (int) $doctorProfile['id'],
        ]);
        $chamberRow = $chamberStmt->fetch(PDO::FETCH_ASSOC);
        if (!$chamberRow) {
            errorResponse('The selected chamber is not available for this doctor.', 422);
        }
        $chamber = trim((string) (
            $chamberRow['name_en']
            ?: $chamberRow['name_bn']
            ?: $chamberRow['address_en']
            ?: $chamberRow['address_bn']
            ?: ('Chamber #' . (int) $chamberId)
        ));
    }

    $details = [
        'doctor_profile_id' => (int) $doctorProfile['id'],
        'chamber_id' => $chamberId,
        'chamber' => $chamber,
        'reason' => $reason,
    ];

    $insertSql = 'INSERT INTO appointments (
        patient_id, patient_name, patient_phone, doctor_id, appointment_date,
        appointment_time, serial_number, request_number, booking_source,
        `type`, `status`, chief_complaint, notes, is_public_request, created_by';
    $valuesSql = ') VALUES (
        :patient_id, :patient_name, :patient_phone, :doctor_id, :appointment_date,
        :appointment_time, :serial_number, :request_number, :booking_source,
        :type, :status, :chief_complaint, :notes, :is_public_request, :created_by';
    $params = [
        ':patient_id' => $patientId > 0 ? $patientId : null,
        ':patient_name' => $publicName !== '' ? $publicName : null,
        ':patient_phone' => $publicPhone !== '' ? $publicPhone : null,
        ':doctor_id' => $legacyDoctorId,
        ':appointment_date' => $appointmentDate,
        ':appointment_time' => $appointmentTime !== '' ? $appointmentTime : null,
        ':serial_number' => $serialNumber,
        ':request_number' => $requestNumber,
        ':booking_source' => $bookingSource,
        ':type' => $appointmentType,
        ':status' => $status,
        ':chief_complaint' => $reason !== '' ? $reason : null,
        ':notes' => json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ':is_public_request' => $bookingSource === 'homepage' ? 1 : 0,
        ':created_by' => isset($actor['id']) ? (int) $actor['id'] : null,
    ];

    if (appointmentTableColumnExists($db, 'doctor_profile_id')) {
        $insertSql .= ', doctor_profile_id';
        $valuesSql .= ', :doctor_profile_id';
        $params[':doctor_profile_id'] = (int) $doctorProfile['id'];
    }
    if (appointmentTableColumnExists($db, 'chamber_id')) {
        $insertSql .= ', chamber_id';
        $valuesSql .= ', :chamber_id';
        $params[':chamber_id'] = $chamberId !== null ? (int) $chamberId : null;
    }
    if (appointmentTableColumnExists($db, 'chamber_name')) {
        $insertSql .= ', chamber_name';
        $valuesSql .= ', :chamber_name';
        $params[':chamber_name'] = $chamber !== '' ? $chamber : null;
    }
    if ($idempotencyKey !== '' && appointmentTableColumnExists($db, 'idempotency_key')) {
        $insertSql .= ', idempotency_key';
        $valuesSql .= ', :idempotency_key';
        $params[':idempotency_key'] = $idempotencyKey;
    }
    $stmt = $db->prepare($insertSql . $valuesSql . ')');
    $stmt->execute($params);

    $appointmentId = (int) $db->lastInsertId();
    $history = $db->prepare(
        'INSERT INTO appointment_status_history '
        . '(appointment_id, old_status, new_status, changed_by, change_reason) '
        . 'VALUES (:appointment_id, NULL, :status, :changed_by, :reason)'
    );
    $history->execute([
        ':appointment_id' => $appointmentId,
        ':status' => $status,
        ':changed_by' => isset($actor['id']) ? (int) $actor['id'] : null,
        ':reason' => 'Central appointment created',
    ]);

    $db->commit();
    $db->prepare('SELECT RELEASE_LOCK(:lock_key)')
        ->execute([':lock_key' => $slotLockKey]);
    logAudit(
        isset($actor['id']) ? (int) $actor['id'] : null,
        $patientId > 0 ? $patientId : null,
        'create',
        'appointment',
        $appointmentId,
        null,
        [
            'doctor_profile_id' => (int) $doctorProfile['id'],
            'booking_source' => $bookingSource,
        ]
    );

    return [
        'appointment_id' => $appointmentId,
        'id' => $appointmentId,
        'patient_id' => $patientId > 0 ? $patientId : null,
        'doctor_profile_id' => (int) $doctorProfile['id'],
        'doctor_id' => $legacyDoctorId,
        'appointment_date' => $appointmentDate,
        'appointment_time' => $appointmentTime !== '' ? $appointmentTime : null,
        'status' => $status,
        'booking_source' => $bookingSource,
        'request_number' => $requestNumber,
        'serial_number' => $serialNumber,
        'duplicate' => false,
    ];
}
