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
    $id=filter_var($input['id'] ?? null,FILTER_VALIDATE_INT);
    if ($id===false||$id<1) errorResponse('Invalid navigation item ID.',422);
    $old=$db->prepare('SELECT * FROM public_navigation_draft_items WHERE id=:id');
    $old->execute([':id'=>$id]);
    $row=$old->fetch(PDO::FETCH_ASSOC);
    if (!$row) errorResponse('Navigation item not found.',404);
    $db->beginTransaction();
    $del=$db->prepare('DELETE FROM public_navigation_draft_items WHERE id=:id');
    $del->execute([':id'=>$id]);
    $audit=$db->prepare('INSERT INTO public_navigation_audit (admin_id,action,entity_type,entity_id,old_value,new_value) VALUES (:admin,:action,:entity,:entity_id,:old,NULL)');
    $audit->execute([':admin'=>(int)$user['id'],':action'=>'delete',':entity'=>'public_navigation_item',':entity_id'=>$id,':old'=>json_encode($row,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES)]);
    $db->prepare('UPDATE public_navigation_state SET draft_revision=draft_revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=1')->execute();
    $db->commit();
    successResponse(['deleted'=>true,'id'=>$id], 'Public navigation item deleted.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation delete error: ' . $e->getMessage());
    errorResponse('Could not delete public navigation item.',500);
}
