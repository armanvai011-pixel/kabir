<?php
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../public-navigation/common.php';
handleCors();
requireMethod('POST');
$user = publicNavigationAdmin();
$input = getJsonInput();
try {
    $db = Database::getInstance();
    ensurePublicNavigationDraft($db, (int)$user['id']);
    $items = publicNavigationDraftItems($db);
    $publishedItems = array_values(array_filter($items, static fn($row) => (int)$row['is_active'] === 1));
    foreach ($publishedItems as $item) validatePublicNavigationDestination($item['destination_type'], $item['destination_value']);
    $settings = publicNavigationDraftSettings($db);
    $settings = validatePublicNavigationSettings($settings);

    $db->beginTransaction();
    $db->exec("UPDATE public_navigation_versions SET status='archived' WHERE status='published'");
    $db->exec('DELETE FROM public_navigation_items');
    $insertLive = $db->prepare('INSERT INTO public_navigation_items
      (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile)
      VALUES (:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile)');
    foreach ($items as $item) {
        $insertLive->execute([
            ':key'=>$item['menu_key'],':en'=>$item['label_en'],':bn'=>$item['label_bn'],':type'=>$item['destination_type'],
            ':value'=>$item['destination_value'],':order'=>(int)$item['display_order'],':active'=>(int)$item['is_active'],
            ':desktop'=>(int)$item['show_desktop'],':mobile'=>(int)$item['show_mobile']
        ]);
    }
    $upsertSetting = $db->prepare('INSERT INTO public_navigation_settings (setting_key,setting_value,updated_by) VALUES (:key,:value,:by)
      ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value),updated_by=VALUES(updated_by),updated_at=CURRENT_TIMESTAMP');
    foreach ($settings as $key=>$value) $upsertSetting->execute([':key'=>$key,':value'=>$value,':by'=>(int)$user['id']]);

    $max = (int)$db->query('SELECT COALESCE(MAX(version_number),0) FROM public_navigation_versions')->fetchColumn();
    $config = json_encode(['items'=>$items,'settings'=>$settings], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
    $stmt = $db->prepare('INSERT INTO public_navigation_versions (version_number,configuration_json,status,created_by,published_by,published_at) VALUES (:number,:config,:status,:created,:published,NOW())');
    $stmt->execute([':number'=>$max+1,':config'=>$config,':status'=>'published',':created'=>(int)$user['id'],':published'=>(int)$user['id']]);
    $versionId = (int)$db->lastInsertId();
    $state = $db->prepare('UPDATE public_navigation_state SET published_version_id=:version_id,updated_at=CURRENT_TIMESTAMP WHERE id=1');
    $state->execute([':version_id'=>$versionId]);
    $audit = $db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,NULL,:new)');
    $audit->execute([':admin'=>(int)$user['id'],':action'=>'publish',':entity'=>'public_navigation',':entity_id'=>$versionId,':new'=>$config]);
    $db->commit();
    successResponse(['version'=>$max+1], 'Public navigation published.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation publish error: ' . $e->getMessage());
    errorResponse('Could not publish public navigation.', 500);
}
