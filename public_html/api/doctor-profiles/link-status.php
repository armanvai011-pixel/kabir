<?php
require_once __DIR__ . '/link-common.php';
handleCors();
requireMethod('GET');
$doctor = requireAuth();
if (($doctor['session_type'] ?? '') !== 'user'
    || !in_array((string) ($doctor['role'] ?? ''), doctorRoles(), true)) {
    errorResponse('Only internal Doctor accounts can view profile link status.', 403);
}

try {
    $db = Database::getInstance();
    $profile = resolveDoctorProfileForUser($db, (int) $doctor['id']);
    $request = doctorProfileLinkRequestForUser($db, (int) $doctor['id']);
    successResponse([
        'profile' => $profile ? [
            'doctor_profile_id' => (int) $profile['id'],
            'slug' => $profile['slug'],
            'name' => $profile['name'],
            'status' => $profile['status'],
        ] : null,
        'request' => $request ? [
            'id' => (int) $request['id'],
            'doctor_profile_id' => (int) $request['doctor_profile_id'],
            'profile_name' => $request['profile_name'],
            'profile_slug' => $request['profile_slug'],
            'status' => $request['status'],
            'requested_at' => $request['requested_at'],
            'decided_at' => $request['decided_at'],
            'decision_note' => $request['decision_note'],
        ] : null,
        'email_verified' => !empty($doctor['email_verified_at']),
    ], 'Doctor profile link status retrieved.');
} catch (Throwable $e) {
    error_log('Doctor profile link status failed: ' . $e->getMessage());
    errorResponse('Could not load profile link status.', 500);
}
