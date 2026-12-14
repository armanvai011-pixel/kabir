<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();
$input = getJsonInput();
$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$restore = filter_var($input['restore'] ?? false, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
if ($id === false || $id < 1) errorResponse('Invalid announcement ID.', 422);
if ($restore === null) errorResponse('Invalid restore request.', 422);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $exists = $db->prepare('SELECT * FROM homepage_announcements WHERE id = :id');
    $exists->execute([':id' => $id]);
    $record = $exists->fetch(PDO::FETCH_ASSOC);
    if (!$record) errorResponse('Announcement not found.', 404);
    if ($restore) {
        $stmt = $db->prepare(
            "UPDATE homepage_announcements
             SET status = 'draft', is_enabled = 0, is_published = 0,
                 published_at = NULL, updated_by = :user_id
             WHERE id = :id"
        );
        $stmt->execute([':user_id' => announcementUserId($user), ':id' => $id]);
        logAnnouncementAudit($user, 'restore', $id, $record, ['status' => 'draft']);
        $db->commit();
        successResponse(['id' => $id, 'status' => 'draft'], 'Announcement restored');
    }
    $stmt = $db->prepare(
        "UPDATE homepage_announcements
         SET status = 'archived', is_enabled = 0, is_published = 0,
             published_at = NULL, updated_by = :user_id
         WHERE id = :id"
    );
    $stmt->execute([':user_id' => announcementUserId($user), ':id' => $id]);
    logAnnouncementAudit($user, 'archive', $id, $record, ['status' => 'archived']);
    $db->commit();
    successResponse(['id' => $id, 'status' => 'archived'], 'Announcement archived');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Announcement archive error: ' . $e->getMessage());
    errorResponse('Could not archive announcement.', 500);
}
