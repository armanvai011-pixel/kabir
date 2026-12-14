-- Hero section polymorphic attribution, immutable history, and audit trail.
-- Safe to run repeatedly. Existing user attribution remains in legacy columns.

SET @has_actor_type = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'site_settings'
    AND COLUMN_NAME = 'updated_by_actor_type'
);
SET @sql = IF(@has_actor_type = 0,
  'ALTER TABLE site_settings ADD COLUMN updated_by_actor_type VARCHAR(20) NULL AFTER updated_by',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_actor_id = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'site_settings'
    AND COLUMN_NAME = 'updated_by_actor_id'
);
SET @sql = IF(@has_actor_id = 0,
  'ALTER TABLE site_settings ADD COLUMN updated_by_actor_id BIGINT UNSIGNED NULL AFTER updated_by_actor_type',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_actor_index = (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'site_settings'
    AND INDEX_NAME = 'idx_site_settings_actor'
);
SET @sql = IF(@has_actor_index = 0,
  'ALTER TABLE site_settings ADD INDEX idx_site_settings_actor (updated_by_actor_type, updated_by_actor_id)',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS hero_section_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  version_number INT UNSIGNED NOT NULL,
  hero_data JSON NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'published',
  change_description VARCHAR(500) NULL,
  source_revision INT UNSIGNED NOT NULL DEFAULT 0,
  created_by BIGINT UNSIGNED NULL,
  created_by_actor_type VARCHAR(20) NULL,
  created_by_actor_id BIGINT UNSIGNED NULL,
  created_by_actor_role VARCHAR(100) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_by BIGINT UNSIGNED NULL,
  published_by_actor_type VARCHAR(20) NULL,
  published_by_actor_id BIGINT UNSIGNED NULL,
  published_by_actor_role VARCHAR(100) NULL,
  published_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_hero_version_number (version_number),
  KEY idx_hero_status_created (status, created_at),
  KEY idx_hero_actor_created (created_by_actor_type, created_by_actor_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @hero_columns = JSON_ARRAY(
  'change_description', 'source_revision', 'created_by_actor_type',
  'created_by_actor_id', 'created_by_actor_role', 'published_by_actor_type',
  'published_by_actor_id', 'published_by_actor_role'
);
SET @hero_ddl = JSON_OBJECT(
  'change_description', 'ADD COLUMN change_description VARCHAR(500) NULL AFTER status',
  'source_revision', 'ADD COLUMN source_revision INT UNSIGNED NOT NULL DEFAULT 0 AFTER change_description',
  'created_by_actor_type', 'ADD COLUMN created_by_actor_type VARCHAR(20) NULL AFTER created_by',
  'created_by_actor_id', 'ADD COLUMN created_by_actor_id BIGINT UNSIGNED NULL AFTER created_by_actor_type',
  'created_by_actor_role', 'ADD COLUMN created_by_actor_role VARCHAR(100) NULL AFTER created_by_actor_id',
  'published_by_actor_type', 'ADD COLUMN published_by_actor_type VARCHAR(20) NULL AFTER published_by',
  'published_by_actor_id', 'ADD COLUMN published_by_actor_id BIGINT UNSIGNED NULL AFTER published_by_actor_type',
  'published_by_actor_role', 'ADD COLUMN published_by_actor_role VARCHAR(100) NULL AFTER published_by_actor_id'
);
-- Each column is checked independently so partially migrated tables are safe.
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[0]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[1]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[2]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[3]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[4]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[5]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[6]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @column_name = JSON_UNQUOTE(JSON_EXTRACT(@hero_columns, '$[7]'));
SET @column_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions' AND COLUMN_NAME = @column_name);
SET @sql = IF(@column_exists = 0, CONCAT('ALTER TABLE hero_section_versions ', JSON_UNQUOTE(JSON_EXTRACT(@hero_ddl, CONCAT('$.', @column_name)))), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_hero_actor_index = (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_section_versions'
    AND INDEX_NAME = 'idx_hero_actor_created'
);
SET @sql = IF(@has_hero_actor_index = 0,
  'ALTER TABLE hero_section_versions ADD INDEX idx_hero_actor_created (created_by_actor_type, created_by_actor_id, created_at)',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE hero_section_versions
  ALTER COLUMN status SET DEFAULT 'published';

CREATE TABLE IF NOT EXISTS hero_section_audit (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_type VARCHAR(20) NOT NULL,
  actor_id BIGINT UNSIGNED NOT NULL,
  actor_role VARCHAR(100) NOT NULL,
  action VARCHAR(40) NOT NULL,
  outcome VARCHAR(20) NOT NULL DEFAULT 'success',
  previous_config JSON NULL,
  new_config JSON NULL,
  version_id BIGINT UNSIGNED NULL,
  version_number INT UNSIGNED NULL,
  revision INT UNSIGNED NULL,
  details JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_hero_audit_actor_time (actor_type, actor_id, created_at),
  KEY idx_hero_audit_action_time (action, created_at),
  KEY idx_hero_audit_version (version_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO admin_permissions (key_name, module_name, description)
VALUES ('manage_hero_section', 'Website', 'Manage and publish the homepage Hero section');

INSERT IGNORE INTO admin_roles (name, slug, description, is_system)
VALUES ('Administrator', 'administrator', 'Administrator account', 1);

INSERT IGNORE INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.key_name = 'manage_hero_section'
WHERE r.slug IN ('super_admin', 'system_admin', 'admin', 'administrator');

