-- Version 2: additive lifecycle and RBAC migration for homepage announcements.
-- Run once against an existing installation; this preserves every announcement row.
ALTER TABLE homepage_announcements
  ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT 'draft' AFTER is_published,
  ADD COLUMN published_at DATETIME NULL AFTER status,
  ADD INDEX idx_ann_status_schedule (status, start_at, expires_at, priority);

ALTER TABLE homepage_announcements
  ADD COLUMN revision INT UNSIGNED NOT NULL DEFAULT 1 AFTER dismissal_duration;

UPDATE homepage_announcements
SET status = 'published',
    published_at = COALESCE(published_at, created_at, NOW())
WHERE is_published = 1;

INSERT IGNORE INTO admin_roles (name, slug, description, is_system)
VALUES ('Administrator', 'admin', 'Administrator account', 1);

INSERT IGNORE INTO admin_permissions (key_name, module_name, description)
VALUES ('manage_announcements', 'Website', 'Manage homepage announcements');

INSERT IGNORE INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
CROSS JOIN admin_permissions p
WHERE r.slug IN ('system_admin', 'admin')
  AND p.key_name = 'manage_announcements';

DELETE rp
FROM admin_role_permissions rp
JOIN admin_roles r ON r.id = rp.role_id AND r.slug IN ('super_admin', 'content_admin')
JOIN admin_permissions p ON p.id = rp.permission_id AND p.key_name = 'manage_announcements';
