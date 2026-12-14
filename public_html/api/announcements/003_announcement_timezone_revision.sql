-- Additive migration for announcement UTC storage convention and revision tracking.
-- Existing DATETIME values are preserved without reinterpretation.
-- New and updated start_at/expires_at values are stored as UTC DATETIME.

DROP PROCEDURE IF EXISTS add_announcement_revision_if_missing;
DELIMITER //
CREATE PROCEDURE add_announcement_revision_if_missing()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'homepage_announcements'
      AND COLUMN_NAME = 'revision'
  ) THEN
    ALTER TABLE homepage_announcements
      ADD COLUMN revision INT UNSIGNED NOT NULL DEFAULT 1 AFTER dismissal_duration;
  END IF;
END//
DELIMITER ;
CALL add_announcement_revision_if_missing();
DROP PROCEDURE IF EXISTS add_announcement_revision_if_missing;
