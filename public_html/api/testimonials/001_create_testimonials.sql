-- Database-backed testimonial system
-- Run manually after backing up user_preferences/site_config data.

CREATE TABLE IF NOT EXISTS testimonials (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  legacy_id VARCHAR(191) NULL,
  patient_name VARCHAR(255) NULL,
  patient_name_bn VARCHAR(255) NULL,
  display_name VARCHAR(255) NULL,
  display_name_bn VARCHAR(255) NULL,
  is_anonymous TINYINT(1) NOT NULL DEFAULT 0,
  testimonial_text TEXT NOT NULL,
  testimonial_text_bn TEXT NULL,
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  testimonial_date DATE NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  consent_status VARCHAR(32) NOT NULL DEFAULT 'not_requested',
  consent_at DATETIME NULL,
  consent_withdrawn_at DATETIME NULL,
  consent_method VARCHAR(100) NULL,
  submission_source VARCHAR(32) NOT NULL DEFAULT 'admin',
  submitter_user_id BIGINT UNSIGNED NULL,
  internal_notes TEXT NULL,
  rejection_reason TEXT NULL,
  approved_by BIGINT UNSIGNED NULL,
  approved_at DATETIME NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 0,
  published_at DATETIME NULL,
  published_by BIGINT UNSIGNED NULL,
  archived_at DATETIME NULL,
  deleted_at DATETIME NULL,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_testimonials_legacy_id (legacy_id),
  KEY ix_testimonials_public (status, is_published, consent_status, deleted_at, archived_at),
  KEY ix_testimonials_status (status, created_at),
  KEY ix_testimonials_submission_source (submission_source, created_at),
  CONSTRAINT chk_testimonials_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS testimonial_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  testimonial_id BIGINT UNSIGNED NOT NULL,
  old_status VARCHAR(32) NULL,
  new_status VARCHAR(32) NOT NULL,
  reason TEXT NULL,
  changed_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_testimonial_status_history (testimonial_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
