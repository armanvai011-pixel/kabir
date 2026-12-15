<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('GET');
$admin = doctorProfileAdmin();
doctorProfileRequire($admin, 'view_doctor_profiles');
try {
    $db = Database::getInstance();
    $canManageLinks = in_array((string) ($admin['role'] ?? ''), ['admin', 'super_admin'], true);
    $linkColumns = $canManageLinks
        ? ', u.email AS linked_email, u.full_name AS linked_account_name,
           u.is_active AS linked_account_active, u.email_verified_at AS linked_email_verified_at'
        : '';
    $linkJoin = $canManageLinks ? ' LEFT JOIN users u ON u.id = dp.user_id' : '';
    $stmt = $db->query(
        "SELECT dp.*{$linkColumns}
         FROM doctor_profiles dp{$linkJoin}
         WHERE dp.deleted_at IS NULL
         ORDER BY dp.display_order ASC, dp.name ASC"
    );
    $doctors = array_map(
        'decorateDoctorProfileIdentity',
        $stmt->fetchAll(PDO::FETCH_ASSOC)
    );
    require_once __DIR__ . '/link-common.php';
    $linkHistory = $canManageLinks ? doctorProfileLinkHistory($db) : [];
    foreach ($doctors as &$doctor) {
        $doctor['link_status'] = !empty($doctor['user_id']) ? 'linked' : 'unlinked';
        $doctor['link_history'] = array_values(array_filter(
            $linkHistory,
            static fn(array $request): bool => (int) $request['doctor_profile_id'] === (int) $doctor['id']
        ));
    }
    unset($doctor);
    successResponse([
        'doctors' => $doctors,
        'link_requests' => $canManageLinks ? array_values(array_filter(
            $linkHistory,
            static fn(array $request): bool => $request['status'] === 'pending'
        )) : [],
        'link_history' => $linkHistory,
    ], 'Doctor profiles retrieved');
} catch (Throwable $e) {
    error_log('Doctor profile admin list failed: ' . $e->getMessage());
    errorResponse('Could not load doctor profiles.', 500);
}
