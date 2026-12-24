<?php
/**
 * POST /api/appointments/public_create.php
 * Creates a public appointment or admission request for staff review.
 */

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/../appointment_central_service.php';

handleCors();
requireMethod('POST');
checkRateLimit('public_appointment_' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 5, 900);
requireCsrfToken();

$input = getJsonInput();
$missing = validateRequired($input, [
    'booking_type', 'patient_name', 'patient_phone', 'appointment_date',
]);
if ($missing) {
    errorResponse('Missing required booking fields.', 400, ['missing_fields' => $missing]);
}

$bookingType = $input['booking_type'];
if (!in_array($bookingType, ['chamber', 'admitted'], true)) {
    errorResponse('Invalid booking type.', 422);
}
if ($bookingType === 'admitted') {
    errorResponse('Hospital admission requests must use the admission workflow, not appointment booking.', 422);
}

$readText = static function (string $key, int $maxLength, bool $required = false) use ($input): string {
    $value = $input[$key] ?? '';
    if (!is_string($value) && !is_numeric($value)) {
        errorResponse('Invalid field: ' . $key, 422);
    }
    $value = trim((string) $value);
    $length = function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
    if ($length > $maxLength || ($required && $value === '')) {
        errorResponse('Invalid field: ' . $key, 422);
    }
    return $value;
};

$patientName = $readText('patient_name', 255, true);
$patientPhone = $readText('patient_phone', 50, true);
$doctorProfileId = (int) ($input['doctor_profile_id'] ?? $input['doctorId'] ?? 0);
if ($bookingType === 'chamber' && $doctorProfileId < 1) {
    errorResponse('Choose a valid doctor for chamber appointments.', 422);
}
$chamberId = filter_var(
    $input['chamber_id'] ?? $input['chamberId'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);
if ($bookingType === 'chamber' && $chamberId === false) {
    errorResponse('Choose a valid chamber for the appointment.', 422);
}
$appointmentDate = $readText('appointment_date', 10, true);
$date = DateTimeImmutable::createFromFormat('!Y-m-d', $appointmentDate);
$dateErrors = DateTimeImmutable::getLastErrors();
if (!$date || $date->format('Y-m-d') !== $appointmentDate
    || ($dateErrors !== false && ($dateErrors['warning_count'] || $dateErrors['error_count']))
    || $appointmentDate < date('Y-m-d')) {
    errorResponse('Choose a valid date that is not in the past.', 422);
}

if (!preg_match('/^\+?[0-9(). -]{7,24}$/', $patientPhone)) {
    errorResponse('Enter a valid phone number.', 422);
}

$appointmentTime = $readText('appointment_time', 5);
if ($appointmentTime !== '' && !preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $appointmentTime)) {
    errorResponse('Enter a valid appointment time.', 422);
}

$details = [
    'booking_type' => $bookingType,
    'doctor_profile_id' => $doctorProfileId,
    'chamber_id' => (int) ($input['chamber_id'] ?? 0),
    'chamber' => $readText('chamber', 255),
    'reason' => $readText('reason', 2000),
    'hospital_name' => $readText('hospital_name', 255),
    'bed_ward_number' => $readText('bed_ward_number', 100),
    'admission_reason' => $readText('admission_reason', 2000),
    'referring_doctor' => $readText('referring_doctor', 255),
];

try {
    $db = Database::getInstance();
    $doctorProfileId = (int) ($input['doctor_profile_id'] ?? $input['doctorId'] ?? 0);
    $actor = [];
    $result = createCentralAppointment($db, $actor, [
        'booking_type' => 'chamber',
        'doctor_profile_id' => $doctorProfileId,
        'chamber_id' => $details['chamber_id'] > 0 ? $details['chamber_id'] : null,
        'patient_name' => $patientName,
        'patient_phone' => $patientPhone,
        'appointment_date' => $appointmentDate,
        'appointment_time' => $appointmentTime,
        'reason' => $details['reason'],
        'chamber' => $details['chamber'],
        'booking_source' => 'homepage',
        'status' => 'scheduled',
    ]);

    http_response_code(201);
    successResponse($result, 'Booking request received. Staff will contact you to confirm.');
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    errorResponse($e->getMessage(), 422);
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public appointment request failed: ' . $e->getMessage());
    errorResponse('Could not submit your request. Please try again.', 500);
}