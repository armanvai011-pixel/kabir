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
    if (!is_array($items)) errorResponse('Reorder items are required.', 422);
    $db->beginTransaction();
    $stmt = $db->prepare('UPDATE public_navigation_items SET display_order=:order,updated_at=CURRENT_TIMESTAMP WHERE id=:id');
    foreach (array_values($items) as $index=>$item) {
        $id=filter_var($item['id'] ?? null,FILTER_VALIDATE_INT);
        if ($id===false||$id<1) errorResponse('Invalid navigation item ID.',422);
        $stmt->execute([':order'=>$index+1,':id'=>$id]);
    }
    $db->commit();
    successResponse(['reordered'=>count($items)], 'Public navigation order saved.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public navigation reorder error: ' . $e->getMessage());
    errorResponse('Could not reorder public navigation.', 500);
}
