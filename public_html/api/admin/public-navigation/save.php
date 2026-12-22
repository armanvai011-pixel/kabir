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
    $items = $input['items'] ?? null;
    $settings = $input['settings'] ?? null;
    if (!is_array($items) || count($items) > 100) errorResponse('Navigation items are invalid.', 422);
    if (!is_array($settings)) errorResponse('Navigation settings are required.', 422);

    $expectedRevision = filter_var($input['revision'] ?? null, FILTER_VALIDATE_INT);
    $revisionRow = $db->query('SELECT draft_revision FROM public_navigation_state WHERE id=1')->fetchColumn();
    $revision = $revisionRow !== false ? (int)$revisionRow : 0;
    if ($expectedRevision !== false && $expectedRevision !== null && $expectedRevision !== $revision) {
        errorResponse('Navigation draft changed elsewhere. Refresh and retry.', 409);
    }

    $db->beginTransaction();
    $seen = [];
    $update = $db->prepare('UPDATE public_navigation_draft_items SET menu_key=:key,label_en=:en,label_bn=:bn,destination_type=:type,destination_value=:value,display_order=:order,is_active=:active,show_desktop=:desktop,show_mobile=:mobile,updated_at=CURRENT_TIMESTAMP WHERE id=:id');
    $insert = $db->prepare('INSERT INTO public_navigation_draft_items (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile) VALUES (:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile)');
    $submittedIds = [];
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
            $id = filter_var($item['id'], FILTER_VALIDATE_INT);
            if ($id === false || $id < 1) errorResponse('Invalid navigation item ID.',422);
            $params[':id']=$id;
            $submittedIds[]=$id;
            $update->execute($params);
            if ($update->rowCount() === 0) {
                $exists = $db->prepare('SELECT 1 FROM public_navigation_draft_items WHERE id=:id');
                $exists->execute([':id'=>$id]);
                if (!$exists->fetchColumn()) errorResponse('Navigation item no longer exists in the draft.',409);
            }
        } else {
            $insert->execute($params);
        }
    }
    $db->exec('DELETE FROM public_navigation_draft_items WHERE id NOT IN (' . ($submittedIds ? implode(',', array_map('intval',$submittedIds)) : '0') . ')');

    $normalizedSettings = validatePublicNavigationSettings($settings);
    $upsertSetting = $db->prepare('INSERT INTO public_navigation_draft_settings (setting_key,setting_value,updated_by) VALUES (:key,:value,:by)
      ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value),updated_by=VALUES(updated_by),updated_at=CURRENT_TIMESTAMP');
    foreach ($normalizedSettings as $key=>$value) $upsertSetting->execute([':key'=>$key,':value'=>$value,':by'=>(int)$user['id']]);

    $nextRevision = $revision + 1;
    $state = $db->prepare('UPDATE public_navigation_state SET draft_revision=:revision,updated_at=CURRENT_TIMESTAMP WHERE id=1');
    $state->execute([':revision'=>$nextRevision]);
    $auditStmt = $db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,:old,:new)');
    $auditStmt->execute([
        ':admin'=>(int)$user['id'],':action'=>'draft_save',':entity'=>'public_navigation',':entity_id'=>null,
        ':old'=>null,':new'=>json_encode(['revision'=>$nextRevision,'items'=>$items,'settings'=>$normalizedSettings],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES)
    ]);
    $db->commit();
    successResponse(['saved'=>true,'revision'=>$nextRevision], 'Public navigation draft saved.');
} catch (InvalidArgumentException $e) {
    if ($db->inTransaction()) $db->rollBack();
    errorResponse($e->getMessage(), 422);
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation save error: ' . $e->getMessage());
    errorResponse('Could not save public navigation draft.', 500);
}
