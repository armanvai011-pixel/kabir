<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();
$input = getJsonInput();
$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
if ($id === false || $id < 1) errorResponse('Invalid announcement ID.', 422);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $oldStmt = $db->prepare('SELECT * FROM homepage_announcements WHERE id = :id');
    $oldStmt->execute([':id' => $id]);
    $oldRow = announcementRow($oldStmt);
    if (!$oldRow) errorResponse('Announcement not found.', 404);
    if (!empty($oldRow['image_path'])) {
        $relative = ltrim((string) $oldRow['image_path'], '/');
        $file = realpath(__DIR__ . '/../../' . $relative);
        $uploadRoot = realpath(__DIR__ . '/../../assets/uploads/announcements');
        if ($file && $uploadRoot && str_starts_with($file, $uploadRoot . DIRECTORY_SEPARATOR)) {
            @unlink($file);
        }
    }
    $stmt = $db->prepare('DELETE FROM homepage_announcements WHERE id = :id');
    $stmt->execute([':id' => $id]);
    logAnnouncementAudit($user, 'delete', $id, $oldRow, null);
    $db->commit();
    successResponse(['id' => $id], 'Announcement deleted');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Announcement delete error: ' . $e->getMessage());
    errorResponse('Could not delete announcement.', 500);
}
