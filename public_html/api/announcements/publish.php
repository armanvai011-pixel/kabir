<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();
$input = getJsonInput();
$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$published = filter_var($input['is_published'] ?? null, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
if ($id === false || $id < 1 || $published === null) errorResponse('Invalid publish request.', 422);

try {
    $db = Database::getInstance();
    $db->exec("SET time_zone = '+00:00'");
    $current = $db->prepare('SELECT * FROM homepage_announcements WHERE id = :id');
    $current->execute([':id' => $id]);
    $record = $current->fetch(PDO::FETCH_ASSOC);
    if (!$record) errorResponse('Announcement not found.', 404);
    $currentStatus = (string) $record['status'];
    if ($currentStatus === 'archived') errorResponse('Archived announcements must be restored before publication status can change.', 409);
    if ($published && !empty($record['expires_at']) && strcmp((string) $record['expires_at'], announcementUtcNow()) <= 0) {
        errorResponse('An expired announcement cannot be published.', 422);
    }
    $db->beginTransaction();
    $stmt = $db->prepare(
        'UPDATE homepage_announcements SET is_enabled = :enabled, is_published = :published, '
        . 'status = :status, published_at = :published_at, updated_by = :user_id WHERE id = :id'
    );
    $stmt->execute([
        ':enabled' => $published ? 1 : 0,
        ':published' => $published ? 1 : 0,
        ':status' => $published ? 'published' : 'draft',
        ':published_at' => $published ? announcementUtcNow() : null,
        ':user_id' => announcementUserId($user),
        ':id' => $id,
    ]);
    logAnnouncementAudit($user, $published ? 'publish' : 'unpublish', $id, $record, ['is_published' => $published ? 1 : 0]);
    $db->commit();
    successResponse(['id' => $id, 'is_published' => $published ? 1 : 0], $published ? 'Announcement published' : 'Announcement unpublished');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Announcement publish error: ' . $e->getMessage());
    errorResponse('Could not update publication status.', 500);
}
