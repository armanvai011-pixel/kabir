CREATE TABLE IF NOT EXISTS doctor_profile_link_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_profile_id BIGINT UNSIGNED NOT NULL,
  requested_by_user_id BIGINT UNSIGNED NOT NULL,
  requested_email VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  decided_by_user_id BIGINT UNSIGNED NULL,
  decided_by_account_type VARCHAR(32) NULL,
  decided_by_account_id BIGINT UNSIGNED NULL,
  decided_at DATETIME NULL,
  decision_note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_doctor_profile_link_profile_status (doctor_profile_id, status, requested_at),
  KEY ix_doctor_profile_link_user_status (requested_by_user_id, status, requested_at),
  CONSTRAINT chk_doctor_profile_link_status CHECK (
    status IN ('pending', 'approved', 'rejected', 'revoked')
  ),
  CONSTRAINT fk_doctor_profile_link_profile FOREIGN KEY (doctor_profile_id)
    REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_doctor_profile_link_requester FOREIGN KEY (requested_by_user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_doctor_profile_link_decider FOREIGN KEY (decided_by_user_id)
    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX IF NOT EXISTS ix_doctor_profile_link_pending_profile
  ON doctor_profile_link_requests (doctor_profile_id, status);

ALTER TABLE doctor_profile_link_requests
  ADD COLUMN IF NOT EXISTS decided_by_account_type VARCHAR(32) NULL AFTER decided_by_user_id,
  ADD COLUMN IF NOT EXISTS decided_by_account_id BIGINT UNSIGNED NULL AFTER decided_by_account_type;

INSERT INTO doctor_profile_link_requests (
  doctor_profile_id,
  requested_by_user_id,
  requested_email,
  status,
  requested_at,
  decided_by_user_id,
  decided_at,
  decision_note
)
SELECT
  dp.id,
  dp.user_id,
  u.email,
  'approved',
  dp.created_at,
  CASE
    WHEN EXISTS (
      SELECT 1 FROM users existing_user
      WHERE existing_user.id = COALESCE(dp.updated_by, dp.created_by)
    ) THEN COALESCE(dp.updated_by, dp.created_by)
    ELSE NULL
  END,
  dp.updated_at,
  'Existing approved link preserved during linking migration.'
FROM doctor_profiles dp
JOIN users u ON u.id = dp.user_id
WHERE dp.deleted_at IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM doctor_profile_link_requests existing
    WHERE existing.doctor_profile_id = dp.id
      AND existing.requested_by_user_id = dp.user_id
  );
