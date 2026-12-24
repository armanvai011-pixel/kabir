ALTER TABLE doctor_profiles
  DROP INDEX ix_doctor_profile_account_email;

ALTER TABLE doctor_profiles
  DROP COLUMN account_email;
