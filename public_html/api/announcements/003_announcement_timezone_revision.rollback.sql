-- Rollback for 003_announcement_timezone_revision.sql.
-- Announcements and their lifecycle values are preserved.
DROP PROCEDURE IF EXISTS drop_announcement_revision_if_present;
DELIMITER //
CREATE PROCEDURE drop_announcement_revision_if_present()
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'homepage_announcements'
      AND COLUMN_NAME = 'revision'
  ) THEN
    ALTER TABLE homepage_announcements DROP COLUMN revision;
  END IF;
END//
DELIMITER ;
CALL drop_announcement_revision_if_present();
DROP PROCEDURE IF EXISTS drop_announcement_revision_if_present;
