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
    $items = $input['items'] ?? null;
    $settings = $input['settings'] ?? null;
    if (!is_array($items) || count($items) > 100) errorResponse('Navigation items are invalid.', 422);
    if (!is_array($settings)) errorResponse('Navigation settings are required.', 422);

    $db->beginTransaction();
    $seen = [];
    $update = $db->prepare('UPDATE public_navigation_items SET menu_key=:key,label_en=:en,label_bn=:bn,destination_type=:type,destination_value=:value,display_order=:order,is_active=:active,show_desktop=:desktop,show_mobile=:mobile,updated_at=CURRENT_TIMESTAMP WHERE id=:id');
    $insert = $db->prepare('INSERT INTO public_navigation_items (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile) VALUES (:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile)');
    foreach (array_values($items) as $index => $item) {
        if (!is_array($item)) errorResponse('Invalid navigation item.', 422);
        $key = strtolower(trim((string)($item['menu_key'] ?? '')));
        $en = trim((string)($item['label_en'] ?? ''));
        $bn = trim((string)($item['label_bn'] ?? ''));
        $type = trim((string)($item['destination_type'] ?? ''));
        $value = trim((string)($item['destination_value'] ?? ''));
        if (!preg_match('/^[a-z0-9][a-z0-9_-]{1,99}$/', $key) || $en === '' || $bn === '' || strlen($en)>150 || strlen($bn)>150) errorResponse('Invalid menu item at position ' . ($index + 1) . '.', 422);
        if (isset($seen[$key])) errorResponse('Duplicate menu key: ' . $key, 422);
        $seen[$key] = true;
        validatePublicNavigationDestination($type, $value);
        $params = [
            ':key'=>$key, ':en'=>$en, ':bn'=>$bn, ':type'=>$type, ':value'=>$value,
            ':order'=>max(0,(int)($item['display_order'] ?? $index + 1)),
            ':active'=>((int)($item['is_active'] ?? 1)) ? 1 : 0,
            ':desktop'=>((int)($item['show_desktop'] ?? 1)) ? 1 : 0,
            ':mobile'=>((int)($item['show_mobile'] ?? 1)) ? 1 : 0,
        ];
        if (!empty($item['id'])) {
            $params[':id']=(int)$item['id'];
            $update->execute($params);
        } else {
            $insert->execute($params);
        }
    }

    $allowedSettings = array_keys(publicNavigationSettingsDefaults());
    $updateSetting = $db->prepare('UPDATE public_navigation_settings SET setting_value=:value,updated_by=:by,updated_at=CURRENT_TIMESTAMP WHERE setting_key=:key');
    $insertSetting = $db->prepare('INSERT INTO public_navigation_settings (setting_key,setting_value,updated_by) VALUES (:key,:value,:by)');
    foreach ($allowedSettings as $key) {
        $raw = $settings[$key] ?? publicNavigationSettingsDefaults()[$key];
        if (str_ends_with($key, '_enabled')) $value = $raw ? '1' : '0';
        else $value = is_string($raw) ? trim($raw) : '';
        if (str_contains($key, 'phone') || str_contains($key, 'whatsapp')) {
            if ($value !== '' && !preg_match('/^\+?[0-9]{7,20}$/', $value)) throw new InvalidArgumentException('Invalid emergency phone number.');
        }
        $params = [':key'=>$key, ':value'=>$value, ':by'=>(int)$user['id']];
        $updateSetting->execute($params);
        if ($updateSetting->rowCount() === 0) $insertSetting->execute($params);
    }
    $db->commit();
    $auditStmt = $db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,:old,:new)');
    $auditStmt->execute([':admin'=>(int)$user['id'],':action'=>'draft_save',':entity'=>'public_navigation',':entity_id'=>null,':old'=>null,':new'=>json_encode(['items'=>$items,'settings'=>$settings],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES)]);
    successResponse(['saved'=>true], 'Public navigation draft saved.');
} catch (InvalidArgumentException $e) {
    if ($db->inTransaction()) $db->rollBack();
    errorResponse($e->getMessage(), 422);
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation save error: ' . $e->getMessage());
    errorResponse('Could not save public navigation draft.', 500);
}
