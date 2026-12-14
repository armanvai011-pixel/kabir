<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();
$input = getJsonInput();
$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$startAt = normalizeAnnouncementDate($input['start_at'] ?? null);
if ($id === false || $id < 1 || $startAt === null) errorResponse('A valid announcement and start time are required.', 422);
if (strcmp($startAt, announcementUtcNow()) <= 0) errorResponse('The scheduled start time must be in the future.', 422);

try {
    $db = Database::getInstance();
    $db->exec("SET time_zone = '+00:00'");
    $query = $db->prepare('SELECT * FROM homepage_announcements WHERE id = :id');
    $query->execute([':id' => $id]);
    $record = $query->fetch(PDO::FETCH_ASSOC);
    if (!$record) errorResponse('Announcement not found.', 404);
    if ($record['status'] === 'archived') errorResponse('Archived announcements cannot be scheduled.', 409);
    if (!empty($record['expires_at']) && strcmp((string) $record['expires_at'], $startAt) <= 0) {
        errorResponse('Expiry must be after the scheduled start time.', 422);
    }

    $db->beginTransaction();
    $stmt = $db->prepare(
        "UPDATE homepage_announcements
         SET status = 'published', is_enabled = 1, is_published = 1,
             start_at = :start_at, published_at = :published_at, updated_by = :user_id
         WHERE id = :id"
    );
    $stmt->execute([
        ':start_at' => $startAt,
        ':published_at' => $startAt,
        ':user_id' => announcementUserId($user),
        ':id' => $id,
    ]);
    logAnnouncementAudit($user, 'schedule', $id, $record, ['start_at' => $startAt]);
    $db->commit();
    successResponse(['id' => $id, 'status' => 'scheduled', 'start_at' => $startAt], 'Announcement scheduled');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Announcement schedule error: ' . $e->getMessage());
    errorResponse('Could not schedule announcement.', 500);
}
