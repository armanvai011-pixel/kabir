<?php
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('GET');
try {
    $db = Database::getInstance();
    ensurePublicNavigationSchema($db);
    $stmt = $db->prepare('SELECT id,menu_key,label_en,label_bn,destination_type,destination_value,display_order,show_desktop,show_mobile,created_at,updated_at
      FROM public_navigation_items
      WHERE is_active=1 ORDER BY display_order ASC, id ASC');
    $stmt->execute();
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    successResponse(['items'=>$items], 'Published public navigation retrieved.');
} catch (Throwable $e) {
    error_log('Public navigation list error: ' . $e->getMessage());
    errorResponse('Could not load public navigation.', 500);
}
