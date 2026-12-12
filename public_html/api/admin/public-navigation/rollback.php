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
    $insert = $db->prepare('INSERT INTO public_navigation_items (id,menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile,created_at,updated_at) VALUES (:id,:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile,:created,:updated)');
    foreach ($config['items'] as $item) {
        validatePublicNavigationDestination($item['destination_type'],$item['destination_value']);
        $insert->execute([
            ':id'=>(int)$item['id'], ':key'=>$item['menu_key'], ':en'=>$item['label_en'], ':bn'=>$item['label_bn'],
            ':type'=>$item['destination_type'], ':value'=>$item['destination_value'], ':order'=>(int)$item['display_order'],
            ':active'=>(int)$item['is_active'], ':desktop'=>(int)$item['show_desktop'], ':mobile'=>(int)$item['show_mobile'],
            ':created'=>$item['created_at'], ':updated'=>$item['updated_at'],
        ]);
    }
    if (is_array($config['settings'] ?? null)) {
        $set = $db->prepare('UPDATE public_navigation_settings SET setting_value=:value,updated_by=:by,updated_at=CURRENT_TIMESTAMP WHERE setting_key=:key');
        foreach ($config['settings'] as $key=>$value) {
            $set->execute([':key'=>$key,':value'=>is_bool($value)?($value?'1':'0'):((string)$value),':by'=>(int)$user['id']]);
        }
    }
    $db->exec("UPDATE public_navigation_versions SET status='archived' WHERE status='published'");
    $updateVersion = $db->prepare("UPDATE public_navigation_versions SET status='published',published_by=:by,published_at=NOW() WHERE id=:id");
    $updateVersion->execute([':by'=>(int)$user['id'],':id'=>$versionId]);
    $db->commit();
    successResponse(['restored'=>true,'version_id'=>$versionId], 'Previous public navigation version restored.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation rollback error: ' . $e->getMessage());
    errorResponse('Could not restore public navigation version.', 500);
}
