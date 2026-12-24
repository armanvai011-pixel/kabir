-- Private verified-login email for doctor profile linking.
-- Additive and rerunnable. Review reconciliation output before enabling the unique index.

ALTER TABLE doctor_profiles
  ADD COLUMN IF NOT EXISTS account_email VARCHAR(255) NULL AFTER user_id;

SET @account_email_profile_index_exists := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA=DATABASE()
    AND TABLE_NAME='doctor_profiles'
    AND INDEX_NAME='ix_doctor_profile_account_email'
);
SET @account_email_profile_index_sql := IF(
  @account_email_profile_index_exists=0,
  'ALTER TABLE doctor_profiles ADD INDEX ix_doctor_profile_account_email (account_email)',
  'SELECT 1'
);
PREPARE doctor_profile_account_email_index_stmt FROM @account_email_profile_index_sql;
EXECUTE doctor_profile_account_email_index_stmt;
DEALLOCATE PREPARE doctor_profile_account_email_index_stmt;

-- Normalize existing private values only; never compare or backfill from public contacts.
UPDATE doctor_profiles
SET account_email = LOWER(TRIM(account_email))
WHERE account_email IS NOT NULL;
