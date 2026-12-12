<?php
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../public-navigation/common.php';
handleCors();
requireMethod('POST');
$user = publicNavigationAdmin();
$input = getJsonInput();
try {
    $db = Database::getInstance();
    ensurePublicNavigationSchema($db);
    $items = $db->query('SELECT * FROM public_navigation_items ORDER BY display_order ASC,id ASC')->fetchAll(PDO::FETCH_ASSOC);
    $publishedItems = array_values(array_filter($items, static fn($row) => (int)$row['is_active'] === 1));
    if (count($publishedItems) === 0) errorResponse('Cannot publish an empty public navigation.', 422);
    foreach ($publishedItems as $item) validatePublicNavigationDestination($item['destination_type'], $item['destination_value']);
    $settings = publicNavigationSettings($db);

    $db->beginTransaction();
    $db->exec("UPDATE public_navigation_versions SET status='archived' WHERE status='published'");
    $max = (int)$db->query('SELECT COALESCE(MAX(version_number),0) FROM public_navigation_versions')->fetchColumn();
    $config = json_encode(['items'=>$items,'settings'=>$settings], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
    $stmt = $db->prepare('INSERT INTO public_navigation_versions (version_number,configuration_json,status,created_by,published_by,published_at) VALUES (:number,:config,:status,:created,:published,NOW())');
    $stmt->execute([':number'=>$max+1,':config'=>$config,':status'=>'published',':created'=>(int)$user['id'],':published'=>(int)$user['id']]);
    $audit = $db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,NULL,:new)');
    $audit->execute([':admin'=>(int)$user['id'],':action'=>'publish',':entity'=>'public_navigation',':entity_id'=>(int)$stmt->rowCount(),':new'=>$config]);
    $db->commit();
    successResponse(['version'=>$max+1], 'Public navigation published.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation publish error: ' . $e->getMessage());
    errorResponse('Could not publish public navigation.', 500);
}
