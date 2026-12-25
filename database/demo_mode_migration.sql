-- Demo environment marker and reset support.
-- This migration is additive and never deletes application data.

CREATE TABLE IF NOT EXISTS demo_markers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  table_name VARCHAR(128) NOT NULL,
  record_id BIGINT UNSIGNED NOT NULL,
  demo_key VARCHAR(191) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_demo_markers_record (table_name, record_id),
  UNIQUE KEY uq_demo_markers_key (demo_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS demo_seed_runs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  action VARCHAR(32) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'success',
  records_created INT UNSIGNED NOT NULL DEFAULT 0,
  records_updated INT UNSIGNED NOT NULL DEFAULT 0,
  error_summary TEXT NULL,
  executed_by VARCHAR(191) NULL,
  credential_file_status VARCHAR(32) NOT NULL DEFAULT 'not_generated',
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_demo_seed_runs_status_time (status, started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP PROCEDURE IF EXISTS add_demo_column;
DELIMITER //
CREATE PROCEDURE add_demo_column(IN table_name_in VARCHAR(128))
BEGIN
  SET @sql = (
    SELECT IF(
      NOT EXISTS (
        SELECT 1 FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = table_name_in
      ),
      'SELECT 1',
      IF(
      EXISTS (
        SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = table_name_in
          AND COLUMN_NAME = 'is_demo'
      ),
      'SELECT 1',
      CONCAT('ALTER TABLE `', table_name_in, '` ADD COLUMN is_demo TINYINT(1) NOT NULL DEFAULT 0')
      )
    )
  );
  PREPARE statement FROM @sql;
  EXECUTE statement;
  DEALLOCATE PREPARE statement;
END//
DELIMITER ;

CALL add_demo_column('users');
CALL add_demo_column('admin_accounts');
CALL add_demo_column('patients');
CALL add_demo_column('patient_login');
CALL add_demo_column('doctor_profiles');
CALL add_demo_column('doctor_chambers');
CALL add_demo_column('staff_profiles');
CALL add_demo_column('appointments');
CALL add_demo_column('classroom_courses');
CALL add_demo_column('learning_videos');
CALL add_demo_column('testimonials');
CALL add_demo_column('invoices');
CALL add_demo_column('payments');
CALL add_demo_column('notifications');
DROP PROCEDURE IF EXISTS add_demo_column;
