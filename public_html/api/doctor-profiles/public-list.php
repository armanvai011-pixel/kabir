<?php
require_once __DIR__ . '/common.php';
require_once __DIR__ . '/../doctor_identity.php';
handleCors();
requireMethod('GET');
try {
    $db = Database::getInstance();
    $suspensionColumn = doctorIdentityTableColumnExists($db, 'doctor_profiles', 'suspended_at')
        ? ' AND suspended_at IS NULL'
        : '';
    $stmt = $db->prepare(
        "SELECT id,slug,doctor_key,name,name_bn,designation,designation_bn,specialty,specialty_bn,
                short_qualifications,short_qualifications_bn,short_bio,short_bio_bn,photograph_url,
                years_experience,workplace,workplace_bn,chamber_name,public_contact,presentation_level,status,
                is_featured,display_order
         FROM doctor_profiles
         WHERE status='published'{$suspensionColumn} AND homepage_visible=1 AND deleted_at IS NULL AND archived_at IS NULL
         ORDER BY is_featured DESC, display_order ASC, name ASC"
    );
    $stmt->execute();
    $doctors = array_map(
        'decorateDoctorProfileIdentity',
        $stmt->fetchAll(PDO::FETCH_ASSOC)
    );
    successResponse(['doctors' => $doctors], 'Published doctors retrieved');
} catch (Throwable $e) {
    error_log('Doctor profile public list failed: ' . $e->getMessage());
    errorResponse('Could not load doctors.', 500);
}
