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
    $versionId = filter_var($input['version_id'] ?? null, FILTER_VALIDATE_INT);
    if ($versionId === false || $versionId < 1) errorResponse('A valid published version is required.', 422);
    $stmt = $db->prepare('SELECT * FROM public_navigation_versions WHERE id=:id');
    $stmt->execute([':id'=>$versionId]);
    $version = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$version) errorResponse('Navigation version not found.', 404);
    $config = json_decode($version['configuration_json'], true);
    if (!is_array($config) || !is_array($config['items'] ?? null) || count($config['items']) === 0) errorResponse('Saved navigation version is invalid.', 422);

    $db->beginTransaction();
    $db->exec('DELETE FROM public_navigation_items');
    $insert = $db->prepare('INSERT INTO public_navigation_items (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile) VALUES (:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile)');
    foreach ($config['items'] as $item) {
        validatePublicNavigationDestination($item['destination_type'],$item['destination_value']);
        $insert->execute([
            ':key'=>$item['menu_key'], ':en'=>$item['label_en'], ':bn'=>$item['label_bn'],
            ':type'=>$item['destination_type'], ':value'=>$item['destination_value'], ':order'=>(int)$item['display_order'],
            ':active'=>(int)$item['is_active'], ':desktop'=>(int)$item['show_desktop'], ':mobile'=>(int)$item['show_mobile']
        ]);
    }
    if (is_array($config['settings'] ?? null)) {
        $normalized = validatePublicNavigationSettings($config['settings']);
        $set = $db->prepare('INSERT INTO public_navigation_settings (setting_key,setting_value,updated_by) VALUES (:key,:value,:by)
          ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value),updated_by=VALUES(updated_by),updated_at=CURRENT_TIMESTAMP');
        foreach ($normalized as $key=>$value) $set->execute([':key'=>$key,':value'=>$value,':by'=>(int)$user['id']]);
    }
    $db->exec("UPDATE public_navigation_versions SET status='archived' WHERE status='published'");
    $max = (int)$db->query('SELECT COALESCE(MAX(version_number),0) FROM public_navigation_versions')->fetchColumn();
    $newConfig = json_encode($config, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
    $publish = $db->prepare('INSERT INTO public_navigation_versions (version_number,configuration_json,status,created_by,published_by,published_at) VALUES (:number,:config,:status,:created,:published,NOW())');
    $publish->execute([':number'=>$max+1,':config'=>$newConfig,':status'=>'published',':created'=>(int)$user['id'],':published'=>(int)$user['id']]);
    $newVersionId=(int)$db->lastInsertId();
    $db->prepare('UPDATE public_navigation_state SET published_version_id=:id,updated_at=CURRENT_TIMESTAMP WHERE id=1')->execute([':id'=>$newVersionId]);

    // The restored snapshot also becomes the editable draft.
    $db->exec('DELETE FROM public_navigation_draft_items');
    $draftInsert = $db->prepare('INSERT INTO public_navigation_draft_items (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile) VALUES (:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile)');
    foreach ($config['items'] as $item) $draftInsert->execute([
        ':key'=>$item['menu_key'],':en'=>$item['label_en'],':bn'=>$item['label_bn'],':type'=>$item['destination_type'],
        ':value'=>$item['destination_value'],':order'=>(int)$item['display_order'],':active'=>(int)$item['is_active'],
        ':desktop'=>(int)$item['show_desktop'],':mobile'=>(int)$item['show_mobile']
    ]);
    $db->exec('DELETE FROM public_navigation_draft_settings');
    $draftSetting = $db->prepare('INSERT INTO public_navigation_draft_settings (setting_key,setting_value,updated_by) VALUES (:key,:value,:by)');
    foreach (validatePublicNavigationSettings($config['settings'] ?? []) as $key=>$value) $draftSetting->execute([':key'=>$key,':value'=>$value,':by'=>(int)$user['id']]);
    $db->prepare('UPDATE public_navigation_state SET draft_revision=draft_revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=1')->execute();

    $audit=$db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,:old,:new)');
    $audit->execute([':admin'=>(int)$user['id'],':action'=>'rollback',':entity'=>'public_navigation',':entity_id'=>$newVersionId,':old'=>(string)$versionId,':new'=>$newConfig]);
    $db->commit();
    successResponse(['restored'=>true,'version_id'=>$versionId], 'Previous public navigation version restored.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation rollback error: ' . $e->getMessage());
    errorResponse('Could not restore public navigation version.', 500);
}
