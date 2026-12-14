<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();

$sql = file_get_contents(__DIR__ . '/schema.sql');
if (!is_string($sql) || trim($sql) === '') errorResponse('Migration SQL could not be loaded.', 500);
try {
    $db = Database::getInstance();
    $db->exec("SET time_zone = '+00:00'");
    $db->exec($sql);
    $columns = $db->query('SHOW COLUMNS FROM homepage_announcements')->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('status', $columns, true)) {
        $db->exec("ALTER TABLE homepage_announcements ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT 'draft' AFTER is_published");
    }
    if (!in_array('published_at', $columns, true)) {
        $db->exec('ALTER TABLE homepage_announcements ADD COLUMN published_at DATETIME NULL AFTER status');
    }
    if (!in_array('revision', $columns, true)) {
        $db->exec('ALTER TABLE homepage_announcements ADD COLUMN revision INT UNSIGNED NOT NULL DEFAULT 1 AFTER dismissal_duration');
    }
    $indexes = $db->query('SHOW INDEX FROM homepage_announcements')->fetchAll(PDO::FETCH_COLUMN, 2);
    if (!in_array('idx_ann_status_schedule', $indexes, true)) {
        $db->exec('ALTER TABLE homepage_announcements ADD INDEX idx_ann_status_schedule (status, start_at, expires_at, priority)');
    }
    $db->exec(
        "UPDATE homepage_announcements
         SET status = 'published', published_at = COALESCE(published_at, created_at, NOW())
         WHERE is_published = 1 AND status = 'draft'"
    );
    $db->exec(
        "INSERT IGNORE INTO admin_permissions (key_name, module_name, description)
         VALUES ('manage_announcements', 'Website', 'Manage homepage announcements')"
    );
    $db->exec(
        "INSERT IGNORE INTO admin_role_permissions (role_id, permission_id)
         SELECT r.id, p.id FROM admin_roles r CROSS JOIN admin_permissions p
         WHERE r.slug IN ('system_admin','admin') AND p.key_name = 'manage_announcements'"
    );
    $db->exec(
        "INSERT IGNORE INTO admin_roles (name, slug, description, is_system)
         VALUES ('Administrator', 'admin', 'Administrator account', 1)"
    );
    $db->exec(
        "INSERT IGNORE INTO admin_role_permissions (role_id, permission_id)
         SELECT r.id, p.id FROM admin_roles r CROSS JOIN admin_permissions p
         WHERE r.slug = 'admin' AND p.key_name = 'manage_announcements'"
    );
    $db->exec(
        "DELETE rp FROM admin_role_permissions rp
         JOIN admin_roles r ON r.id=rp.role_id AND r.slug IN ('super_admin','content_admin')
         JOIN admin_permissions p ON p.id=rp.permission_id AND p.key_name='manage_announcements'"
    );
    logAudit(announcementUserId($user), null, 'migrate', 'homepage_announcements', null, null, ['migration' => 'homepage_announcements']);
    successResponse(['table' => 'homepage_announcements'], 'Announcement table migration completed');
} catch (Throwable $e) {
    error_log('Announcement migration error: ' . $e->getMessage());
    errorResponse('Could not run the announcement migration.', 500);
}
