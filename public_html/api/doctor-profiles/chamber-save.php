<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$admin = doctorProfileAdmin();
doctorProfileRequire($admin, 'edit_doctor_profiles');
requireCsrfToken();
$input = getJsonInput();
$doctorId = (int) ($input['doctor_profile_id'] ?? 0);
if ($doctorId < 1) errorResponse('Doctor profile is required.', 422);

try {
    $db = Database::getInstance();
    $profile = $db->prepare('SELECT id FROM doctor_profiles WHERE id=:id');
    $profile->execute([':id' => $doctorId]);
    if (!$profile->fetch()) errorResponse('Doctor profile not found.', 404);

    $id = (int) ($input['id'] ?? 0);
    $action = trim((string) ($input['action'] ?? ''));
    if ($action === 'activate' || $action === 'deactivate') {
        if ($id < 1) errorResponse('Chamber is required.', 422);
        $db->beginTransaction();
        $stmt = $db->prepare('SELECT id FROM doctor_chambers WHERE id=:id AND doctor_profile_id=:doctor_id FOR UPDATE');
        $stmt->execute([':id' => $id, ':doctor_id' => $doctorId]);
        if (!$stmt->fetch()) errorResponse('Chamber not found.', 404);
        $db->prepare('UPDATE doctor_chambers SET is_active=:active,updated_by=:user_id WHERE id=:id AND doctor_profile_id=:doctor_id')
            ->execute([
                ':active' => $action === 'activate' ? 1 : 0,
                ':user_id' => (int) $admin['id'],
                ':id' => $id,
                ':doctor_id' => $doctorId,
            ]);
        logAudit((int) $admin['id'], null, $action, 'doctor_chamber', $id, null, ['is_active' => $action === 'activate' ? 1 : 0]);
        $db->commit();
        successResponse(['id' => $id, 'is_active' => $action === 'activate' ? 1 : 0], 'Chamber status updated');
    }
    if ($action === 'delete') {
        if ($id < 1) errorResponse('Chamber is required.', 422);
        $db->beginTransaction();
        $stmt = $db->prepare('SELECT * FROM doctor_chambers WHERE id=:id AND doctor_profile_id=:doctor_id FOR UPDATE');
        $stmt->execute([':id' => $id, ':doctor_id' => $doctorId]);
        $old = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$old) errorResponse('Chamber not found.', 404);
        $column = $db->prepare(
            "SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='appointments' AND COLUMN_NAME='chamber_id'"
        );
        $column->execute();
        if ((int) $column->fetchColumn() > 0) {
            $refs = $db->prepare("SELECT COUNT(*) FROM appointments WHERE chamber_id=:id");
            $refs->execute([':id' => $id]);
            if ((int) $refs->fetchColumn() > 0) {
                $db->rollBack();
                errorResponse('This chamber has appointment history and cannot be deleted. Deactivate it instead.', 409);
            }
        }
        $db->prepare('DELETE FROM doctor_chambers WHERE id=:id AND doctor_profile_id=:doctor_id')
            ->execute([':id' => $id, ':doctor_id' => $doctorId]);
        logAudit((int) $admin['id'], null, 'delete', 'doctor_chamber', $id, $old, null);
        $db->commit();
        successResponse(['id' => $id, 'deleted' => true], 'Chamber deleted');
    }
    if ($action === 'reorder') {
        $ids = is_array($input['ids'] ?? null) ? $input['ids'] : [];
        $db->beginTransaction();
        foreach (array_values($ids) as $index => $rawId) {
            $chamberId = filter_var($rawId, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            if ($chamberId === false) continue;
            $db->prepare('UPDATE doctor_chambers SET display_order=:display_order,updated_by=:user_id WHERE id=:id AND doctor_profile_id=:doctor_id')
                ->execute([
                    ':display_order' => $index,
                    ':user_id' => (int) $admin['id'],
                    ':id' => (int) $chamberId,
                    ':doctor_id' => $doctorId,
                ]);
        }
        $db->commit();
        successResponse(['ids' => $ids], 'Chamber order updated');
    }
    $fields = [
        'name_en' => trim((string) ($input['name_en'] ?? '')),
        'name_bn' => trim((string) ($input['name_bn'] ?? '')),
        'address_en' => trim((string) ($input['address_en'] ?? '')),
        'address_bn' => trim((string) ($input['address_bn'] ?? '')),
        'phone' => trim((string) ($input['phone'] ?? '')),
        'emergency_phone' => trim((string) ($input['emergency_phone'] ?? '')),
        'visiting_days' => trim((string) ($input['visiting_days'] ?? '')),
        'opens_at' => trim((string) ($input['opens_at'] ?? '')) ?: null,
        'closes_at' => trim((string) ($input['closes_at'] ?? '')) ?: null,
        'latitude' => is_numeric($input['latitude'] ?? null) ? (float) $input['latitude'] : null,
        'longitude' => is_numeric($input['longitude'] ?? null) ? (float) $input['longitude'] : null,
        'google_maps_url' => trim((string) ($input['google_maps_url'] ?? '')),
        'appointment_instructions' => trim((string) ($input['appointment_instructions'] ?? '')),
        'appointment_instructions_bn' => trim((string) ($input['appointment_instructions_bn'] ?? '')),
        'is_active' => (int) filter_var($input['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN),
        'display_order' => (int) ($input['display_order'] ?? 0),
    ];
    $validationErrors = [];
    if ($fields['name_en'] === '' && $fields['name_bn'] === '' && $fields['address_en'] === '' && $fields['address_bn'] === '') {
        $validationErrors['name'] = 'Enter an English or Bangla chamber name or address.';
    }
    foreach (['phone', 'emergency_phone'] as $phoneKey) {
        $phone = (string) $fields[$phoneKey];
        if ($phone !== '' && !preg_match('/^\+?[0-9(). -]{7,32}$/', $phone)) {
            $validationErrors[$phoneKey] = 'Enter a valid phone number.';
        }
    }
    $latitude = $fields['latitude'];
    $longitude = $fields['longitude'];
    if (($latitude === null) !== ($longitude === null)) {
        $validationErrors['latitude'] = 'Latitude and longitude must be provided together.';
        $validationErrors['longitude'] = 'Latitude and longitude must be provided together.';
    }
    if ($latitude !== null && ($latitude < -90 || $latitude > 90)) {
        $validationErrors['latitude'] = 'Latitude must be between -90 and 90.';
    }
    if ($longitude !== null && ($longitude < -180 || $longitude > 180)) {
        $validationErrors['longitude'] = 'Longitude must be between -180 and 180.';
    }
    foreach (['opens_at', 'closes_at'] as $timeKey) {
        $time = $fields[$timeKey];
        if ($time !== null && !preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/', $time)) {
            $validationErrors[$timeKey] = 'Enter a valid time.';
        }
    }
    $mapUrl = (string) $fields['google_maps_url'];
    if ($mapUrl !== '') {
        $scheme = parse_url($mapUrl, PHP_URL_SCHEME);
        $host = parse_url($mapUrl, PHP_URL_HOST);
        if (!in_array(strtolower((string) $scheme), ['http', 'https'], true) || $host === null || $host === '') {
            $validationErrors['google_maps_url'] = 'Enter a valid HTTP or HTTPS map URL.';
        }
    }
    if ($validationErrors) {
        errorResponse('Please correct the chamber fields.', 422, ['field_errors' => $validationErrors]);
    }

    $db->beginTransaction();
    if ($id > 0) {
        $oldStmt = $db->prepare('SELECT * FROM doctor_chambers WHERE id=:id AND doctor_profile_id=:doctor_id FOR UPDATE');
        $oldStmt->execute([':id' => $id, ':doctor_id' => $doctorId]);
        $old = $oldStmt->fetch(PDO::FETCH_ASSOC);
        if (!$old) errorResponse('Chamber not found.', 404);
        $set = [];
        $params = [':id' => $id, ':doctor_id' => $doctorId, ':user_id' => (int) $admin['id']];
        foreach ($fields as $key => $value) {
            $set[] = "$key=:$key";
            $params[":$key"] = $value === '' ? null : $value;
        }
        $set[] = 'updated_by=:user_id';
        $db->prepare('UPDATE doctor_chambers SET ' . implode(',', $set) . ' WHERE id=:id AND doctor_profile_id=:doctor_id')
            ->execute($params);
        logAudit((int) $admin['id'], null, 'edit', 'doctor_chamber', $id, $old, $fields);
    } else {
        $columns = array_keys($fields);
        $placeholders = array_map(static fn(string $key): string => ':' . $key, $columns);
        $params = array_combine(
            array_map(static fn(string $key): string => ':' . $key, $columns),
            array_map(static fn(string $key): mixed => $fields[$key] === '' ? null : $fields[$key], $columns)
        );
        $params[':doctor_profile_id'] = $doctorId;
        $params[':user_id'] = (int) $admin['id'];
        $db->prepare(
            'INSERT INTO doctor_chambers
                (doctor_profile_id,' . implode(',', $columns) . ',created_by,updated_by)
             VALUES
                (:doctor_profile_id,' . implode(',', $placeholders) . ',:user_id,:user_id)'
        )->execute($params);
        $id = (int) $db->lastInsertId();
        logAudit((int) $admin['id'], null, 'create', 'doctor_chamber', $id, null, $fields);
    }
    $db->commit();
    $saved = $db->prepare('SELECT * FROM doctor_chambers WHERE id=:id AND doctor_profile_id=:doctor_id');
    $saved->execute([':id' => $id, ':doctor_id' => $doctorId]);
    $record = $saved->fetch(PDO::FETCH_ASSOC);
    successResponse(['id' => $id, 'chamber' => $record ?: null], 'Doctor chamber saved');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Doctor chamber save failed: ' . $e->getMessage());
    errorResponse('Could not save doctor chamber.', 500);
}
