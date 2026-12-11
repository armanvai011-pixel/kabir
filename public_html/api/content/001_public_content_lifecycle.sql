-- Additive migration for independent About and clinic-page draft/publish content.
-- Existing site_settings and gallery records are intentionally left unchanged.

CREATE TABLE IF NOT EXISTS public_content_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  content_key VARCHAR(40) NOT NULL,
  status VARCHAR(20) NOT NULL,
  revision INT UNSIGNED NOT NULL DEFAULT 1,
  content JSON NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_by BIGINT UNSIGNED NULL,
  published_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_content_key_status (content_key, status),
  KEY idx_public_content_status_updated (status, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_content_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  content_key VARCHAR(40) NOT NULL,
  version_number INT UNSIGNED NOT NULL,
  content JSON NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_by BIGINT UNSIGNED NULL,
  published_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_content_version (content_key, version_number),
  KEY idx_public_content_versions_key_published (content_key, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
