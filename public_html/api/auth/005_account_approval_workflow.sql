-- Additive account-approval fields and administrator access requests.
-- Safe for existing cPanel databases; no existing rows or accounts are deleted.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS requested_category VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS actual_role VARCHAR(64) NULL,
  ADD COLUMN IF NOT EXISTS approval_status VARCHAR(32) NULL,
  ADD COLUMN IF NOT EXISTS approved_by BIGINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS approved_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS rejection_reason VARCHAR(1000) NULL,
  ADD COLUMN IF NOT EXISTS reapplication_count INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reapplication_at DATETIME NULL;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS department VARCHAR(255) NULL;

ALTER TABLE patient_login
  MODIFY status ENUM('pending','approved','rejected','suspended','deactivated')
    NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS rejection_reason VARCHAR(1000) NULL,
  ADD COLUMN IF NOT EXISTS approved_by_account_type VARCHAR(32) NULL,
  ADD COLUMN IF NOT EXISTS approved_by_account_id BIGINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS reapplication_count INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reapplication_at DATETIME NULL;

ALTER TABLE admin_accounts
  ADD COLUMN IF NOT EXISTS email VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS suspended_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS deactivated_at DATETIME NULL;

ALTER TABLE password_reset_tokens
  MODIFY account_type ENUM('user','patient','admin','student') NOT NULL;

CREATE TABLE IF NOT EXISTS admin_access_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  requested_role VARCHAR(64) NULL,
  verification_notes TEXT NULL,
  status ENUM('pending','approved','rejected','suspended') NOT NULL DEFAULT 'pending',
  rejection_reason VARCHAR(1000) NULL,
  reviewed_by BIGINT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  approved_admin_account_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_access_username (username),
  KEY ix_admin_access_status (status, created_at),
  CONSTRAINT fk_admin_access_reviewer FOREIGN KEY (reviewed_by) REFERENCES admin_accounts(id) ON DELETE SET NULL,
  CONSTRAINT fk_admin_access_admin_account FOREIGN KEY (approved_admin_account_id) REFERENCES admin_accounts(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
