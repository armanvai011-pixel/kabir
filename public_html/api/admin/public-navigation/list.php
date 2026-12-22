<?php
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../public-navigation/common.php';
handleCors();
requireMethod('GET');
$user = publicNavigationAdmin();
try {
    $db = Database::getInstance();
    ensurePublicNavigationDraft($db, (int)$user['id']);
    ensureInitialPublishedNavigationVersion($db, (int)$user['id']);
    $items = publicNavigationDraftItems($db);
    $settings = publicNavigationDraftSettings($db);
    $revision = (int)$db->query('SELECT draft_revision FROM public_navigation_state WHERE id=1')->fetchColumn();
    $versions = $db->query('SELECT id,version_number,status,created_at,published_at FROM public_navigation_versions ORDER BY version_number DESC LIMIT 20')->fetchAll(PDO::FETCH_ASSOC);
    $audit = $db->query('SELECT id,admin_id,action,entity_type,entity_id,old_value,new_value,created_at FROM public_navigation_audit ORDER BY id DESC LIMIT 100')->fetchAll(PDO::FETCH_ASSOC);
    successResponse(['items'=>$items,'settings'=>$settings,'draft_revision'=>$revision,'versions'=>$versions,'audit'=>$audit], 'Public navigation configuration retrieved.');
} catch (Throwable $e) {
    error_log('Admin public navigation list error: ' . $e->getMessage());
    errorResponse('Could not load public navigation configuration.', 500);
}
