<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('GET');
announcementAdmin();

try {
    $db = Database::getInstance();
    $db->exec("SET time_zone = '+00:00'");
    $stmt = $db->query(
        'SELECT * FROM homepage_announcements '
        . 'ORDER BY priority DESC, display_order ASC, id ASC'
    );
    $utcNow = announcementUtcNow();
    $announcements = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($announcements as &$announcement) {
        $announcement['effective_status'] = effectiveAnnouncementStatus($announcement, $utcNow);
        $announcement['start_at'] = formatAnnouncementDateForDhaka($announcement['start_at'] ?? null);
        $announcement['expires_at'] = formatAnnouncementDateForDhaka($announcement['expires_at'] ?? null);
    }
    unset($announcement);
    successResponse(['announcements' => $announcements], 'Announcements retrieved');
} catch (Throwable $e) {
    error_log('Announcement admin list error: ' . $e->getMessage());
    errorResponse('Could not load announcements.', 500);
}
