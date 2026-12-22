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
    if (!is_array($items)) errorResponse('Reorder items are required.', 422);
    $db->beginTransaction();
    $stmt = $db->prepare('UPDATE public_navigation_draft_items SET display_order=:order,updated_at=CURRENT_TIMESTAMP WHERE id=:id');
    foreach (array_values($items) as $index=>$item) {
        $id=filter_var($item['id'] ?? null,FILTER_VALIDATE_INT);
        if ($id===false||$id<1) errorResponse('Invalid navigation item ID.',422);
        $stmt->execute([':order'=>$index+1,':id'=>$id]);
    }
    $db->prepare('UPDATE public_navigation_state SET draft_revision=draft_revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=1')->execute();
    $audit=$db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,NULL,:new)');
    $audit->execute([':admin'=>(int)$user['id'],':action'=>'draft_reorder',':entity'=>'public_navigation',':entity_id'=>null,':new'=>json_encode($items,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES)]);
    $db->commit();
    successResponse(['reordered'=>count($items)], 'Public navigation order saved.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation reorder error: ' . $e->getMessage());
    errorResponse('Could not reorder public navigation.', 500);
}
