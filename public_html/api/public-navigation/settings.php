<?php
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('GET');
try {
    $db = Database::getInstance();
    ensurePublicNavigationSchema($db);
    $settings = publicNavigationSettings($db);
    $booleans = ['appointment_enabled','emergency_enabled','staff_login_enabled','admin_login_enabled'];
    foreach ($booleans as $key) $settings[$key] = ((int) $settings[$key]) === 1;
    unset($settings['updated_by']);
    successResponse(['settings'=>$settings], 'Public navigation settings retrieved.');
} catch (Throwable $e) {
    error_log('Public navigation settings error: ' . $e->getMessage());
    errorResponse('Could not load public navigation settings.', 500);
}
