-- Fresh-install schema draft for MariaDB 10.11 / cPanel.
-- Schema and system-role seed: no accounts, passwords, clinical records, or destructive statements.
-- Historical core DDL reconciled with active current application migrations; see accompanying reports.
-- Review unresolved API/schema compatibility items before importing into any database.
SET NAMES utf8mb4;
-- admin_accounts
CREATE TABLE IF NOT EXISTS admin_accounts (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    display_name    VARCHAR(255) NOT NULL,
    is_active       TINYINT(1) NOT NULL DEFAULT 1,
    approval_status ENUM('pending','approved','rejected','suspended','deactivated') NOT NULL DEFAULT 'approved',
    approved_by     BIGINT UNSIGNED NULL,
    approved_at     DATETIME NULL,
    rejection_reason VARCHAR(1000) NULL,
    suspended_at    DATETIME NULL,
    deactivated_at  DATETIME NULL,
    created_by      BIGINT UNSIGNED NULL,
    last_login_at   TIMESTAMP NULL DEFAULT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_admin_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_impersonations
CREATE TABLE IF NOT EXISTS admin_impersonations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_account_type VARCHAR(20) NOT NULL,
  actor_account_id BIGINT UNSIGNED NOT NULL,
  target_account_type VARCHAR(20) NOT NULL,
  target_account_id BIGINT UNSIGNED NOT NULL,
  reason VARCHAR(1000) NOT NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  ended_at DATETIME NULL,
  ended_by_account_type VARCHAR(20) NULL,
  ended_by_account_id BIGINT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY ix_admin_impersonation_active (target_account_type, target_account_id, ended_at, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_permissions
CREATE TABLE IF NOT EXISTS admin_permissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  key_name VARCHAR(100) NOT NULL,
  module_name VARCHAR(100) NOT NULL,
  description VARCHAR(500) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_permission_key (key_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_roles
CREATE TABLE IF NOT EXISTS admin_roles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  description VARCHAR(500) NULL,
  is_system TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_role_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- app_navigation_audit
CREATE TABLE IF NOT EXISTS app_navigation_audit (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_user_id BIGINT UNSIGNED NULL,
  action VARCHAR(64) NOT NULL,
  menu_id BIGINT UNSIGNED NULL,
  old_values LONGTEXT NULL,
  new_values LONGTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_navigation_audit_actor (actor_user_id),
  INDEX idx_navigation_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- app_navigation_sections
CREATE TABLE IF NOT EXISTS app_navigation_sections (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  section_key VARCHAR(64) NOT NULL,
  section_label VARCHAR(100) NOT NULL,
  section_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_system TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_navigation_section_key (section_key),
  INDEX idx_navigation_section_order_active (is_active, section_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- appointment_fee_config
CREATE TABLE IF NOT EXISTS appointment_fee_config (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    doctor_id BIGINT UNSIGNED NULL,
    department VARCHAR(100) NULL,
    appointment_type VARCHAR(32) NOT NULL DEFAULT 'regular',
    fee DECIMAL(12,2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    effective_start DATE NOT NULL,
    effective_end DATE NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_by BIGINT UNSIGNED NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_appointment_fee_doctor_type (doctor_id, appointment_type),
    KEY idx_appointment_fee_dates (effective_start, effective_end),
    KEY idx_appointment_fee_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- appointment_financial_links
CREATE TABLE IF NOT EXISTS appointment_financial_links (
    appointment_id BIGINT UNSIGNED NOT NULL,
    invoice_id BIGINT UNSIGNED NOT NULL,
    invoice_item_id BIGINT UNSIGNED NULL,
    fee_snapshot DECIMAL(12,2) NOT NULL,
    fee_category VARCHAR(32) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    fee_config_id BIGINT UNSIGNED NULL,
    doctor_id BIGINT UNSIGNED NULL,
    created_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (appointment_id),
    UNIQUE KEY uq_appointment_financial_invoice (invoice_id),
    KEY idx_appointment_financial_item (invoice_item_id),
    KEY idx_appointment_financial_fee_config (fee_config_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- appointment_number_sequences
CREATE TABLE IF NOT EXISTS appointment_number_sequences (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sequence_month CHAR(6) NOT NULL,
  last_number INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_appointment_sequence_month (sequence_month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- appointment_settings
CREATE TABLE IF NOT EXISTS appointment_settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL,
  setting_value JSON NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_appointment_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- auth_sessions
CREATE TABLE IF NOT EXISTS auth_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  account_type VARCHAR(32) NOT NULL,
  account_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  ip_address VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  expires_at DATETIME NOT NULL,
  last_activity DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY ux_auth_sessions_token_hash (token_hash),
  KEY ix_auth_sessions_account (account_type, account_id, revoked_at, expires_at),
  KEY ix_auth_sessions_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- chat_conversations
CREATE TABLE IF NOT EXISTS chat_conversations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    conversation_type VARCHAR(32) NOT NULL DEFAULT 'patient_support',
    subject VARCHAR(255) NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'open',
    created_by BIGINT UNSIGNED NULL,
    assigned_staff_id BIGINT UNSIGNED NULL,
    last_message_at DATETIME NULL,
    closed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_chat_conversation_patient_status (patient_id, status),
    KEY idx_chat_conversation_assigned (assigned_staff_id, status),
    KEY idx_chat_conversation_last_message (last_message_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- chat_participants
CREATE TABLE IF NOT EXISTS chat_participants (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    conversation_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NULL,
    participant_type VARCHAR(32) NOT NULL,
    patient_id BIGINT UNSIGNED NULL,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    left_at DATETIME NULL,
    last_read_message_id BIGINT UNSIGNED NULL,
    last_read_at DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY ux_chat_participant (conversation_id, participant_type, user_id, patient_id),
    KEY idx_chat_participant_user (user_id, left_at),
    KEY idx_chat_participant_patient (patient_id, left_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_courses
CREATE TABLE IF NOT EXISTS classroom_courses (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT DEFAULT NULL,
            description_bn TEXT DEFAULT NULL,
            category VARCHAR(100) DEFAULT NULL,
            difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
            thumbnail_url VARCHAR(500) DEFAULT NULL,
            instructor_id BIGINT UNSIGNED NOT NULL,
            status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
            estimated_duration VARCHAR(100) DEFAULT NULL,
            total_lessons INT UNSIGNED NOT NULL DEFAULT 0,
            enrolled_count INT UNSIGNED NOT NULL DEFAULT 0,
            view_count INT UNSIGNED NOT NULL DEFAULT 0,
            meta_title VARCHAR(255) DEFAULT NULL,
            meta_description TEXT DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_courses_instructor (instructor_id),
            INDEX idx_courses_category (category),
            INDEX idx_courses_status (status),
            INDEX idx_courses_difficulty (difficulty),
            FULLTEXT INDEX idx_courses_search (title, description)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_quizzes
CREATE TABLE IF NOT EXISTS classroom_quizzes (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            course_id BIGINT UNSIGNED NOT NULL,
            lesson_id BIGINT UNSIGNED DEFAULT NULL,
            title VARCHAR(255) NOT NULL,
            description TEXT DEFAULT NULL,
            passing_score DECIMAL(5,2) NOT NULL DEFAULT 80.00,
            time_limit INT UNSIGNED DEFAULT NULL,
            attempts_allowed TINYINT UNSIGNED NOT NULL DEFAULT 1,
            shuffle_questions TINYINT(1) NOT NULL DEFAULT 1,
            show_explanations TINYINT(1) NOT NULL DEFAULT 1,
            is_published TINYINT(1) NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_quizzes_course (course_id),
            INDEX idx_quizzes_lesson (lesson_id),
            INDEX idx_quizzes_published (is_published)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- clinic_gallery_audit_logs
CREATE TABLE IF NOT EXISTS clinic_gallery_audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  image_id BIGINT UNSIGNED NULL,
  admin_user_id BIGINT UNSIGNED NULL,
  action VARCHAR(40) NOT NULL,
  old_values JSON NULL,
  new_values JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_clinic_gallery_audit_image (image_id, created_at),
  KEY ix_clinic_gallery_audit_admin (admin_user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- clinic_gallery_categories
CREATE TABLE IF NOT EXISTS clinic_gallery_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_clinic_gallery_category_name (name),
  KEY ix_clinic_gallery_category_order (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- clinical_note_revisions
CREATE TABLE IF NOT EXISTS clinical_note_revisions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    clinical_note_id BIGINT UNSIGNED NOT NULL,
    version INT UNSIGNED NOT NULL DEFAULT 1,
    actor_user_id BIGINT UNSIGNED NULL,
    author_role VARCHAR(32) NULL,
    note_type VARCHAR(64) NULL,
    state VARCHAR(32) NOT NULL,
    subjective TEXT NULL,
    objective TEXT NULL,
    assessment TEXT NULL,
    plan TEXT NULL,
    additional_notes TEXT NULL,
    change_reason TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY ux_clinical_note_revision (clinical_note_id, version),
    KEY idx_clinical_note_revision_note (clinical_note_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- financial_payment_categories
CREATE TABLE IF NOT EXISTS financial_payment_categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    default_amount DECIMAL(12,2) NULL,
    amount_mode VARCHAR(16) NOT NULL DEFAULT 'editable',
    patient_required TINYINT(1) NOT NULL DEFAULT 1,
    invoice_required TINYINT(1) NOT NULL DEFAULT 1,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_by BIGINT UNSIGNED NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_financial_payment_category_name (category_name),
    KEY idx_financial_payment_category_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- financial_receipts
CREATE TABLE IF NOT EXISTS financial_receipts (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    receipt_number VARCHAR(64) NOT NULL,
    payment_id BIGINT UNSIGNED NOT NULL,
    patient_id BIGINT UNSIGNED NULL,
    receipt_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    amount_received DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(32) NOT NULL,
    received_by BIGINT UNSIGNED NULL,
    invoice_id BIGINT UNSIGNED NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'issued',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_financial_receipt_number (receipt_number),
    UNIQUE KEY uq_financial_receipt_payment (payment_id),
    KEY idx_financial_receipts_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- financial_refunds
CREATE TABLE IF NOT EXISTS financial_refunds (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    original_payment_id BIGINT UNSIGNED NOT NULL,
    invoice_id BIGINT UNSIGNED NULL,
    payment_allocation_id BIGINT UNSIGNED NULL,
    patient_id BIGINT UNSIGNED NULL,
    refund_amount DECIMAL(12,2) NOT NULL,
    refund_date DATETIME NOT NULL,
    refund_method VARCHAR(32) NOT NULL DEFAULT 'cash',
    reason TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'requested',
    requested_by BIGINT UNSIGNED NULL,
    approved_by BIGINT UNSIGNED NULL,
    processed_by BIGINT UNSIGNED NULL,
    approved_at DATETIME NULL,
    processed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_financial_refunds_payment (original_payment_id),
    KEY idx_financial_refunds_invoice (invoice_id),
    KEY idx_financial_refunds_patient (patient_id),
    KEY idx_financial_refunds_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- footer_config
CREATE TABLE IF NOT EXISTS footer_config (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_name_en VARCHAR(255) NOT NULL DEFAULT 'Dr. Arman Kabir Care',
  clinic_name_bn VARCHAR(255) NULL,
  description_en TEXT NULL,
  description_bn TEXT NULL,
  logo_icon VARCHAR(20) NOT NULL DEFAULT 'stethoscope',
  organization_url VARCHAR(1000) NULL,
  address_en VARCHAR(500) NULL,
  address_bn VARCHAR(500) NULL,
  phone VARCHAR(50) NULL,
  whatsapp VARCHAR(50) NULL,
  email VARCHAR(255) NULL,
  maps_url VARCHAR(1000) NULL,
  directions_url VARCHAR(1000) NULL,
  opening_hours_en VARCHAR(500) NULL,
  opening_hours_bn VARCHAR(500) NULL,
  holiday_notice_en VARCHAR(500) NULL,
  holiday_notice_bn VARCHAR(500) NULL,
  opening_hours_enabled TINYINT(1) NOT NULL DEFAULT 1,
  copyright_text_en VARCHAR(255) NULL,
  copyright_text_bn VARCHAR(255) NULL,
  copyright_year_mode VARCHAR(20) NOT NULL DEFAULT 'automatic',
  copyright_year_manual VARCHAR(20) NULL,
  privacy_title_en VARCHAR(255) NOT NULL DEFAULT 'Privacy Policy',
  privacy_title_bn VARCHAR(255) NULL,
  privacy_content_en TEXT NULL,
  privacy_content_bn TEXT NULL,
  privacy_visible TINYINT(1) NOT NULL DEFAULT 1,
  show_clinic TINYINT(1) NOT NULL DEFAULT 1,
  show_contact TINYINT(1) NOT NULL DEFAULT 1,
  show_opening_hours TINYINT(1) NOT NULL DEFAULT 1,
  show_social TINYINT(1) NOT NULL DEFAULT 1,
  show_quick_links TINYINT(1) NOT NULL DEFAULT 1,
  show_copyright TINYINT(1) NOT NULL DEFAULT 1,
  show_privacy TINYINT(1) NOT NULL DEFAULT 1,
  section_order VARCHAR(500) NOT NULL DEFAULT 'clinic,contact,opening_hours,social,quick_links,copyright',
  theme VARCHAR(20) NOT NULL DEFAULT 'slate',
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  draft_json LONGTEXT NULL,
  published_json LONGTEXT NULL,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- footer_opening_hours
CREATE TABLE IF NOT EXISTS footer_opening_hours (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  day_name VARCHAR(20) NOT NULL,
  opens_at TIME NULL,
  closes_at TIME NULL,
  is_closed TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_footer_day (day_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- footer_quick_links
CREATE TABLE IF NOT EXISTS footer_quick_links (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  stable_id CHAR(36) NOT NULL,
  label_en VARCHAR(255) NOT NULL,
  label_bn VARCHAR(255) NULL,
  url VARCHAR(1000) NOT NULL,
  target VARCHAR(10) NOT NULL DEFAULT '_self',
  display_order INT NOT NULL DEFAULT 0,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_footer_quick_stable (stable_id),
  KEY idx_footer_quick_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- footer_social_links
CREATE TABLE IF NOT EXISTS footer_social_links (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  stable_id CHAR(36) NOT NULL,
  platform VARCHAR(40) NOT NULL,
  label VARCHAR(255) NOT NULL,
  url VARCHAR(1000) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_footer_social_stable (stable_id),
  KEY idx_footer_social_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- hero_section_versions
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

-- investigation_catalogue
CREATE TABLE IF NOT EXISTS investigation_catalogue (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    test_name VARCHAR(255) NOT NULL,
    test_category VARCHAR(100) NULL,
    description TEXT NULL,
    preparation_instructions TEXT NULL,
    sample_type VARCHAR(100) NULL,
    turnaround_hours INT UNSIGNED NULL,
    price_snapshot DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_investigation_catalogue_name (test_name),
    KEY idx_investigation_catalogue_category (test_category),
    KEY idx_investigation_catalogue_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_advice
CREATE TABLE IF NOT EXISTS learning_video_advice (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  video_id BIGINT UNSIGNED NOT NULL,
  advice_title VARCHAR(255) NULL,
  advice_content LONGTEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_video_advice_video (video_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_articles
CREATE TABLE IF NOT EXISTS learning_video_articles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  video_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary TEXT NULL,
  content_html LONGTEXT NOT NULL,
  author VARCHAR(255) NULL,
  source_name VARCHAR(255) NULL,
  source_url VARCHAR(1000) NULL,
  featured_image_path VARCHAR(1000) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY ux_video_article (video_id),
  INDEX ix_article_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_instructions
CREATE TABLE IF NOT EXISTS learning_video_instructions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  video_id BIGINT UNSIGNED NOT NULL,
  instruction_title VARCHAR(255) NULL,
  instruction_content TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_important TINYINT(1) NOT NULL DEFAULT 0,
  timing VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX ix_video_instruction_video (video_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_patient_activity
CREATE TABLE IF NOT EXISTS learning_video_patient_activity (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  recommendation_id BIGINT UNSIGNED NOT NULL,
  patient_id BIGINT UNSIGNED NOT NULL,
  event_type VARCHAR(20) NOT NULL,
  event_timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX ix_activity_recommendation (recommendation_id),
  INDEX ix_activity_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_recommendation_instructions
CREATE TABLE IF NOT EXISTS learning_video_recommendation_instructions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  recommendation_id BIGINT UNSIGNED NOT NULL,
  instruction_title VARCHAR(255) NULL,
  instruction_content TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_important TINYINT(1) NOT NULL DEFAULT 0,
  timing VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX ix_rec_instruction (recommendation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_recommendations
CREATE TABLE IF NOT EXISTS learning_video_recommendations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  video_id BIGINT UNSIGNED NOT NULL,
  patient_id BIGINT UNSIGNED NOT NULL,
  doctor_user_id BIGINT UNSIGNED NOT NULL,
  personal_message TEXT NULL,
  advice_override TEXT NULL,
  follow_up_date DATE NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'normal',
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  recommended_at DATETIME NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  archived_at DATETIME NULL,
  INDEX ix_recommendation_doctor (doctor_user_id),
  INDEX ix_recommendation_patient_status (patient_id, status),
  INDEX ix_recommendation_video (video_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_video_resources
CREATE TABLE IF NOT EXISTS learning_video_resources (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  video_id BIGINT UNSIGNED NOT NULL,
  resource_type VARCHAR(30) NOT NULL,
  title VARCHAR(255) NULL,
  description TEXT NULL,
  storage_path VARCHAR(1000) NOT NULL,
  mime_type VARCHAR(100) NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  caption VARCHAR(255) NULL,
  alt_text VARCHAR(255) NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX ix_video_resource_video (video_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- learning_videos
CREATE TABLE IF NOT EXISTS learning_videos (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, title VARCHAR(255) NOT NULL, description TEXT NULL, detailed_description TEXT NULL, category VARCHAR(120) NOT NULL, category_id BIGINT UNSIGNED NULL, youtube_video_id VARCHAR(32) NOT NULL, youtube_url VARCHAR(1000) NOT NULL, thumbnail_url VARCHAR(500) NULL, duration_seconds INT UNSIGNED NOT NULL DEFAULT 0, access_type VARCHAR(16) NOT NULL DEFAULT 'free', price DECIMAL(12,2) NOT NULL DEFAULT 0.00, currency VARCHAR(8) NOT NULL DEFAULT 'BDT', language VARCHAR(20) NULL, is_published TINYINT(1) NOT NULL DEFAULT 0, publication_status VARCHAR(20) NOT NULL DEFAULT 'draft', is_featured TINYINT(1) NOT NULL DEFAULT 0, display_order INT NOT NULL DEFAULT 0, deleted_at DATETIME NULL, archived_at DATETIME NULL, created_by BIGINT UNSIGNED NULL, updated_by BIGINT UNSIGNED NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (id), KEY idx_learning_video_publication (is_published,publication_status,deleted_at), KEY idx_learning_video_category (category), KEY idx_learning_video_updated (updated_at), KEY idx_learning_video_created_by (created_by), UNIQUE KEY uq_learning_video_youtube_id (youtube_video_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- password_reset_tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  account_type ENUM('user','patient') NOT NULL,
  account_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  email_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  request_ip VARCHAR(45) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_password_reset_token_hash (token_hash),
  KEY ix_password_reset_account_active (account_type, account_id, used_at, expires_at),
  KEY ix_password_reset_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_advice_assignments
CREATE TABLE IF NOT EXISTS patient_advice_assignments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    template_id BIGINT UNSIGNED NULL,
    title VARCHAR(255) NOT NULL,
    content_snapshot LONGTEXT NOT NULL,
    category VARCHAR(64) NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    assigned_at DATETIME NULL,
    visible_from DATETIME NULL,
    expires_at DATETIME NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    published_at DATETIME NULL,
    current_version INT UNSIGNED NOT NULL DEFAULT 1,
    withdrawn_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_advice_patient_status (patient_id, status),
    KEY idx_advice_published (published_at),
    KEY idx_advice_template (template_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_advice_revisions
CREATE TABLE IF NOT EXISTS patient_advice_revisions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    advice_id BIGINT UNSIGNED NOT NULL,
    version INT UNSIGNED NOT NULL,
    title VARCHAR(255) NOT NULL,
    content_snapshot LONGTEXT NOT NULL,
    category VARCHAR(64) NULL,
    changed_by BIGINT UNSIGNED NOT NULL,
    change_note VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY ux_advice_revision (advice_id, version),
    KEY idx_advice_revision_advice (advice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_advice_templates
CREATE TABLE IF NOT EXISTS patient_advice_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(64) NULL,
    content LONGTEXT NOT NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    published_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_advice_template_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_handover_acknowledgments
CREATE TABLE IF NOT EXISTS patient_handover_acknowledgments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    handover_id BIGINT UNSIGNED NOT NULL,
    acknowledged_by BIGINT UNSIGNED NOT NULL,
    acknowledgment_role VARCHAR(32) NULL,
    acknowledged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY ux_handover_acknowledgment (handover_id,acknowledged_by),
    KEY idx_handover_acknowledgment_handover (handover_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- payment_allocations
CREATE TABLE IF NOT EXISTS payment_allocations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    payment_id BIGINT UNSIGNED NOT NULL,
    invoice_id BIGINT UNSIGNED NULL,
    invoice_item_id BIGINT UNSIGNED NULL,
    allocated_amount DECIMAL(12,2) NOT NULL,
    allocation_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    allocated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_payment_alloc_payment (payment_id),
    KEY idx_payment_alloc_invoice (invoice_id),
    KEY idx_payment_alloc_item (invoice_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- prescription_events
CREATE TABLE IF NOT EXISTS prescription_events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    prescription_id BIGINT UNSIGNED NOT NULL,
    actor_user_id BIGINT UNSIGNED NOT NULL,
    action VARCHAR(32) NOT NULL,
    reason TEXT NULL,
    metadata TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_prescription_events_prescription (prescription_id),
    KEY idx_prescription_events_actor (actor_user_id),
    KEY idx_prescription_events_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- procedure_catalogue
CREATE TABLE IF NOT EXISTS procedure_catalogue (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    procedure_code VARCHAR(64) NULL,
    procedure_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NULL,
    description TEXT NULL,
    default_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    department VARCHAR(100) NULL,
    provider_id BIGINT UNSIGNED NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_by BIGINT UNSIGNED NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_procedure_code (procedure_code),
    UNIQUE KEY uq_procedure_name (procedure_name),
    KEY idx_procedure_category (category),
    KEY idx_procedure_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- schema_migrations
CREATE TABLE IF NOT EXISTS schema_migrations (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, migration_key VARCHAR(191) NOT NULL, description VARCHAR(255) NULL, status VARCHAR(32) NOT NULL DEFAULT 'applied', started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, completed_at DATETIME NULL, error_message TEXT NULL, PRIMARY KEY (id), UNIQUE KEY uq_schema_migrations_key (migration_key), KEY idx_schema_migrations_status (status)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- staff_attendance
CREATE TABLE IF NOT EXISTS staff_attendance (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    staff_user_id BIGINT UNSIGNED NOT NULL,
    attendance_date DATE NOT NULL,
    check_in_at DATETIME NULL,
    check_out_at DATETIME NULL,
    attendance_status VARCHAR(32) NOT NULL DEFAULT 'present',
    late_minutes INT UNSIGNED NOT NULL DEFAULT 0,
    work_duration_minutes INT UNSIGNED NULL,
    recorded_by BIGINT UNSIGNED NULL,
    correction_reason TEXT NULL,
    original_check_in_at DATETIME NULL,
    original_check_out_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_staff_attendance_user_date (staff_user_id, attendance_date),
    KEY idx_staff_attendance_date_status (attendance_date, attendance_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- staff_leave_requests
CREATE TABLE IF NOT EXISTS staff_leave_requests (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    staff_user_id BIGINT UNSIGNED NOT NULL,
    leave_type VARCHAR(64) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NULL,
    approval_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    approved_by BIGINT UNSIGNED NULL,
    approval_date DATETIME NULL,
    rejection_reason TEXT NULL,
    supporting_document_url VARCHAR(500) NULL,
    requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_staff_leave_user_dates (staff_user_id, start_date, end_date),
    KEY idx_staff_leave_status (approval_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- staff_profiles
CREATE TABLE IF NOT EXISTS staff_profiles (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    employee_number VARCHAR(64) NULL,
    department VARCHAR(100) NULL,
    designation VARCHAR(100) NULL,
    employment_type VARCHAR(32) NOT NULL DEFAULT 'full_time',
    joining_date DATE NULL,
    employment_status VARCHAR(32) NOT NULL DEFAULT 'active',
    emergency_contact VARCHAR(255) NULL,
    address TEXT NULL,
    created_by BIGINT UNSIGNED NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_staff_profiles_user (user_id),
    UNIQUE KEY uq_staff_profiles_employee (employee_number),
    KEY idx_staff_profiles_department_status (department, employment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- staff_shifts
CREATE TABLE IF NOT EXISTS staff_shifts (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    staff_user_id BIGINT UNSIGNED NOT NULL,
    shift_date DATE NOT NULL,
    shift_type VARCHAR(32) NOT NULL,
    start_time TIME NULL,
    end_time TIME NULL,
    department VARCHAR(100) NULL,
    assigned_location VARCHAR(255) NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'scheduled',
    notes TEXT NULL,
    assigned_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_staff_shifts_user_date (staff_user_id, shift_date),
    KEY idx_staff_shifts_department_date (department, shift_date),
    KEY idx_staff_shifts_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- testimonial_status_history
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

-- testimonials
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

-- user_preferences
CREATE TABLE IF NOT EXISTS user_preferences (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, owner_key VARCHAR(191) NOT NULL, pref_key VARCHAR(191) NOT NULL, pref_value LONGTEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (id), UNIQUE KEY uk_owner_pref_key (owner_key,pref_key), KEY idx_owner_key (owner_key), KEY idx_updated_at (updated_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- users
CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    name_bn VARCHAR(255) DEFAULT NULL,
    role VARCHAR(64) NOT NULL,
    specialization VARCHAR(255) DEFAULT NULL,
    phone VARCHAR(50) DEFAULT NULL,
    address TEXT DEFAULT NULL,
    photo_url VARCHAR(500) DEFAULT NULL,
    signature_url VARCHAR(500) DEFAULT NULL,
    bmdc_registration VARCHAR(100) DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    registration_status VARCHAR(32) NOT NULL DEFAULT 'approved',
    rejection_reason VARCHAR(1000) DEFAULT NULL,
    suspended_by BIGINT UNSIGNED DEFAULT NULL,
    suspended_at DATETIME DEFAULT NULL,
    deactivated_by BIGINT UNSIGNED DEFAULT NULL,
    deactivated_at DATETIME DEFAULT NULL,
    email_verified_at TIMESTAMP NULL DEFAULT NULL,
    last_login_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_active (is_active),
    INDEX idx_users_registration_status (registration_status, is_active),
    CONSTRAINT fk_users_suspended_by FOREIGN KEY (suspended_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_users_deactivated_by FOREIGN KEY (deactivated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- doctor_profiles
-- doctor_profiles.id is the doctor-profile identity; user_id separately maps to users.id.
CREATE TABLE IF NOT EXISTS doctor_profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(191) NOT NULL,
  doctor_key VARCHAR(50) NULL,
  user_id BIGINT UNSIGNED NULL,
  suspended_at DATETIME NULL,
  suspended_by BIGINT UNSIGNED NULL,
  name VARCHAR(255) NOT NULL,
  name_bn VARCHAR(255) NULL,
  designation VARCHAR(255) NULL,
  designation_bn VARCHAR(255) NULL,
  specialty VARCHAR(255) NULL,
  specialty_bn VARCHAR(255) NULL,
  short_qualifications TEXT NULL,
  short_qualifications_bn TEXT NULL,
  short_bio TEXT NULL,
  short_bio_bn TEXT NULL,
  full_bio TEXT NULL,
  full_bio_bn TEXT NULL,
  photograph_url VARCHAR(500) NULL,
  years_experience INT UNSIGNED NULL,
  workplace VARCHAR(255) NULL,
  workplace_bn VARCHAR(255) NULL,
  chamber_name VARCHAR(255) NULL,
  chamber_address TEXT NULL,
  chamber_address_bn TEXT NULL,
  appointment_instructions TEXT NULL,
  appointment_instructions_bn TEXT NULL,
  public_contact VARCHAR(255) NULL,
  presentation_level VARCHAR(20) NOT NULL DEFAULT 'basic',
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  homepage_visible TINYINT(1) NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  published_at DATETIME NULL,
  archived_at DATETIME NULL,
  deleted_at DATETIME NULL,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_doctor_profile_slug (slug),
  UNIQUE KEY uq_doctor_profile_key (doctor_key),
  UNIQUE KEY uq_doctor_profile_user (user_id),
  KEY idx_doctor_profile_public (status, homepage_visible, is_featured, display_order),
  KEY idx_doctor_profile_name (name),
  CONSTRAINT fk_doctor_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_doctor_profile_suspended_by FOREIGN KEY (suspended_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_doctor_profile_level CHECK (presentation_level IN ('basic','complete','featured')),
  CONSTRAINT chk_doctor_profile_status CHECK (status IN ('draft','pending','published','unpublished','archived','trashed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_cvs
CREATE TABLE IF NOT EXISTS doctor_cvs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_key VARCHAR(50) NOT NULL,
  doctor_profile_id BIGINT UNSIGNED NULL,
  doctor_name_en VARCHAR(255) NOT NULL,
  doctor_name_bn VARCHAR(255) NULL,
  pdf_path VARCHAR(500) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_doctor_cv_key (doctor_key),
  KEY idx_doctor_cv_public (is_published, is_visible, display_order),
  KEY ix_doctor_cv_profile (doctor_profile_id),
  CONSTRAINT fk_doctor_cv_profile FOREIGN KEY (doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- investigation_rate_versions
CREATE TABLE IF NOT EXISTS investigation_rate_versions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    catalogue_id BIGINT UNSIGNED NOT NULL,
    test_name VARCHAR(255) NOT NULL,
    test_code VARCHAR(64) NULL,
    price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    effective_start DATE NOT NULL,
    effective_end DATE NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    changed_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_investigation_rate_catalogue (catalogue_id),
    KEY idx_investigation_rate_effective (effective_start, effective_end),
    KEY idx_investigation_rate_active (is_active),
    CONSTRAINT fk_investigation_rate_catalogue FOREIGN KEY (catalogue_id) REFERENCES investigation_catalogue(id) ON DELETE RESTRICT,
    CONSTRAINT fk_investigation_rate_changer FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_account_roles
CREATE TABLE IF NOT EXISTS admin_account_roles (
  account_type VARCHAR(20) NOT NULL,
  account_id BIGINT UNSIGNED NOT NULL,
  role_id BIGINT UNSIGNED NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (account_type, account_id, role_id),
  KEY ix_admin_account_role_account (account_type, account_id),
  CONSTRAINT fk_admin_ar_role FOREIGN KEY (role_id) REFERENCES admin_roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- A single row locks initial provisioning to one Super Admin account.
CREATE TABLE IF NOT EXISTS super_admin_bootstrap_lock (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  account_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY ux_super_admin_bootstrap_account (account_id),
  CONSTRAINT fk_super_admin_bootstrap_account
    FOREIGN KEY (account_id) REFERENCES admin_accounts(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_permission_overrides
CREATE TABLE IF NOT EXISTS admin_permission_overrides (
  account_type VARCHAR(20) NOT NULL,
  account_id BIGINT UNSIGNED NOT NULL,
  permission_id BIGINT UNSIGNED NOT NULL,
  effect VARCHAR(10) NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (account_type, account_id, permission_id),
  CONSTRAINT chk_admin_override_effect CHECK (effect IN ('allow','deny')),
  CONSTRAINT fk_admin_po_permission FOREIGN KEY (permission_id) REFERENCES admin_permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_role_permissions
CREATE TABLE IF NOT EXISTS admin_role_permissions (
  role_id BIGINT UNSIGNED NOT NULL,
  permission_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_admin_rp_role FOREIGN KEY (role_id) REFERENCES admin_roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_admin_rp_permission FOREIGN KEY (permission_id) REFERENCES admin_permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_sessions
CREATE TABLE IF NOT EXISTS admin_sessions (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    admin_id        BIGINT UNSIGNED NOT NULL,
    token           VARCHAR(255) NOT NULL UNIQUE,
    token_hash      CHAR(64) DEFAULT NULL,
    ip_address      VARCHAR(45) DEFAULT NULL,
    user_agent      TEXT DEFAULT NULL,
    expires_at      TIMESTAMP NOT NULL,
    last_activity   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_as_admin (admin_id),
    INDEX idx_as_token (token),
    INDEX idx_as_expires (expires_at),
    FOREIGN KEY (admin_id) REFERENCES admin_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bootstrap/administrator capability seeds. Credentials are provisioned only
-- by PHP from protected server configuration after this SQL has been imported.
INSERT IGNORE INTO admin_roles (name, slug, description, is_system)
VALUES
  ('Super Admin', 'super_admin', 'Highest system authority', 1),
  ('System Admin', 'system_admin', 'System administration', 1),
  ('Content Admin', 'content_admin', 'Website content administration', 1),
  ('Administrator', 'admin', 'Administrator account', 1);

INSERT IGNORE INTO admin_permissions (key_name, module_name, description)
VALUES
  ('view_admins', 'System', 'View administrator accounts'),
  ('create_admin', 'System', 'Create administrator accounts'),
  ('edit_admin', 'System', 'Edit administrator accounts'),
  ('manage_users', 'System', 'Manage system users'),
  ('manage_roles', 'System', 'Manage roles'),
  ('manage_permissions', 'System', 'Manage permissions'),
  ('manage_settings', 'System', 'Manage system configuration'),
  ('manage_navigation', 'System', 'Manage application navigation'),
  ('view_audit_logs', 'System', 'View audit logs'),
  ('manage_audit', 'System', 'Manage audit configuration'),
  ('manage_sessions', 'System', 'Manage account sessions'),
  ('manage_announcements', 'Website', 'Manage homepage announcements'),
  ('manage_hero_section', 'Website', 'Manage and publish the homepage Hero section'),
  ('manage_patient_accounts', 'Patients', 'Manage patient accounts'),
  ('view_staff', 'Staff', 'View staff accounts'),
  ('create_staff', 'Staff', 'Create staff accounts'),
  ('edit_staff', 'Staff', 'Edit staff accounts'),
  ('deactivate_staff', 'Staff', 'Deactivate staff accounts');

INSERT IGNORE INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
CROSS JOIN admin_permissions p
WHERE r.slug = 'super_admin'
  AND p.key_name <> 'manage_announcements';

INSERT IGNORE INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
CROSS JOIN admin_permissions p
WHERE r.slug IN ('system_admin', 'admin')
  AND p.key_name IN ('manage_announcements', 'manage_hero_section');

INSERT IGNORE INTO super_admin_bootstrap_lock (id, account_id) VALUES (1, NULL);

-- app_navigation_items
CREATE TABLE IF NOT EXISTS app_navigation_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  menu_key VARCHAR(64) NOT NULL,
  label VARCHAR(100) NOT NULL,
  route_path VARCHAR(255) NOT NULL,
  icon_key VARCHAR(64) NOT NULL,
  section_id BIGINT UNSIGNED NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  required_permission VARCHAR(255) NULL,
  visibility_mode VARCHAR(32) NOT NULL DEFAULT 'permission',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_system TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_navigation_menu_key (menu_key),
  UNIQUE KEY uk_navigation_route (route_path),
  INDEX idx_navigation_section_sort (section_id, sort_order),
  INDEX idx_navigation_active (is_active),
  CONSTRAINT fk_navigation_item_section FOREIGN KEY (section_id)
    REFERENCES app_navigation_sections(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_announcements
CREATE TABLE IF NOT EXISTS classroom_announcements (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            course_id BIGINT UNSIGNED DEFAULT NULL,
            title VARCHAR(255) NOT NULL,
            content TEXT NOT NULL,
            content_bn TEXT DEFAULT NULL,
            is_pinned TINYINT(1) NOT NULL DEFAULT 0,
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            created_by BIGINT UNSIGNED NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_announcements_course (course_id),
            INDEX idx_announcements_created_by (created_by),
            INDEX idx_announcements_pinned_active (is_pinned, is_active),
            CONSTRAINT fk_ca_course FOREIGN KEY (course_id) REFERENCES classroom_courses(id) ON DELETE SET NULL,
            CONSTRAINT fk_ca_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_exam_schedules
CREATE TABLE IF NOT EXISTS classroom_exam_schedules (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT DEFAULT NULL,
            subject VARCHAR(255) DEFAULT NULL,
            exam_date DATE NOT NULL,
            start_time TIME NOT NULL,
            duration_minutes INT UNSIGNED NOT NULL DEFAULT 60,
            instructions TEXT DEFAULT NULL,
            status ENUM('upcoming','ongoing','completed','cancelled') NOT NULL DEFAULT 'upcoming',
            is_published TINYINT(1) NOT NULL DEFAULT 0,
            is_public TINYINT(1) NOT NULL DEFAULT 1,
            created_by BIGINT UNSIGNED NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_exam_date (exam_date, start_time),
            INDEX idx_exam_public (is_published, is_public),
            CONSTRAINT fk_exams_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_modules
CREATE TABLE IF NOT EXISTS classroom_modules (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            course_id BIGINT UNSIGNED NOT NULL,
            title VARCHAR(255) NOT NULL,
            description TEXT DEFAULT NULL,
            order_index INT UNSIGNED NOT NULL DEFAULT 0,
            is_published TINYINT(1) NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_modules_course (course_id),
            INDEX idx_modules_order (course_id, order_index),
            CONSTRAINT fk_cm_course FOREIGN KEY (course_id) REFERENCES classroom_courses(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_quiz_questions
CREATE TABLE IF NOT EXISTS classroom_quiz_questions (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            quiz_id BIGINT UNSIGNED NOT NULL,
            question_text TEXT NOT NULL,
            question_text_bn TEXT DEFAULT NULL,
            order_index INT UNSIGNED NOT NULL DEFAULT 0,
            points INT UNSIGNED NOT NULL DEFAULT 1,
            explanation TEXT DEFAULT NULL,
            explanation_bn TEXT DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_questions_quiz (quiz_id),
            INDEX idx_questions_order (quiz_id, order_index),
            CONSTRAINT fk_cqq_quiz FOREIGN KEY (quiz_id) REFERENCES classroom_quizzes(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_students
CREATE TABLE IF NOT EXISTS classroom_students (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id BIGINT UNSIGNED NOT NULL UNIQUE,
            student_id VARCHAR(50) NOT NULL UNIQUE,
            full_name VARCHAR(255) NOT NULL,
            name_bn VARCHAR(255) DEFAULT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            phone VARCHAR(50) DEFAULT NULL,
            date_of_birth DATE DEFAULT NULL,
            gender ENUM('male', 'female', 'other') NOT NULL DEFAULT 'male',
            address TEXT DEFAULT NULL,
            photo_url VARCHAR(500) DEFAULT NULL,
            emergency_contact_name VARCHAR(255) DEFAULT NULL,
            emergency_contact_phone VARCHAR(50) DEFAULT NULL,
            blood_group VARCHAR(10) DEFAULT NULL,
            status ENUM('pending', 'approved', 'rejected', 'suspended') NOT NULL DEFAULT 'pending',
            approval_date TIMESTAMP NULL DEFAULT NULL,
            rejected_at TIMESTAMP NULL DEFAULT NULL,
            suspended_at TIMESTAMP NULL DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_student_user (user_id),
            INDEX idx_student_email (email),
            INDEX idx_student_id (student_id),
            INDEX idx_student_status (status),
            CONSTRAINT fk_cs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- clinic_gallery_images
CREATE TABLE IF NOT EXISTS clinic_gallery_images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  legacy_source_id VARCHAR(191) NULL,
  title VARCHAR(255) NOT NULL DEFAULT '',
  caption TEXT NULL,
  caption_bn TEXT NULL,
  alt_text VARCHAR(255) NULL,
  category_id BIGINT UNSIGNED NULL,
  image_path VARCHAR(500) NOT NULL,
  thumbnail_path VARCHAR(500) NULL,
  original_filename VARCHAR(255) NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  image_width INT UNSIGNED NOT NULL DEFAULT 0,
  image_height INT UNSIGNED NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 0,
  uploaded_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_clinic_gallery_legacy_source (legacy_source_id),
  KEY ix_clinic_gallery_public_order (is_published, sort_order, id),
  KEY ix_clinic_gallery_category (category_id),
  KEY ix_clinic_gallery_featured (is_published, is_featured),
  KEY ix_clinic_gallery_created (created_at),
  CONSTRAINT fk_clinic_gallery_category
    FOREIGN KEY (category_id) REFERENCES clinic_gallery_categories (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_chambers
CREATE TABLE IF NOT EXISTS doctor_chambers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    doctor_profile_id BIGINT UNSIGNED NOT NULL,
    name_en VARCHAR(255) NULL,
    name_bn VARCHAR(255) NULL,
    address_en TEXT NULL,
    address_bn TEXT NULL,
    phone VARCHAR(50) NULL,
    emergency_phone VARCHAR(50) NULL,
    visiting_days VARCHAR(255) NULL,
    opens_at TIME NULL,
    closes_at TIME NULL,
    latitude DECIMAL(10,7) NULL,
    longitude DECIMAL(10,7) NULL,
    google_maps_url VARCHAR(1000) NULL,
    appointment_instructions TEXT NULL,
    appointment_instructions_bn TEXT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    display_order INT NOT NULL DEFAULT 0,
    created_by BIGINT UNSIGNED NULL,
    updated_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_doctor_chambers_public (doctor_profile_id, is_active, display_order),
    CONSTRAINT fk_doctor_chambers_profile FOREIGN KEY (doctor_profile_id)
        REFERENCES doctor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_cv_awards
CREATE TABLE IF NOT EXISTS doctor_cv_awards (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_cv_id BIGINT UNSIGNED NOT NULL,
  text VARCHAR(1000) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_cv_award_order (doctor_cv_id, display_order),
  CONSTRAINT fk_cv_award_cv FOREIGN KEY (doctor_cv_id) REFERENCES doctor_cvs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_cv_experience
CREATE TABLE IF NOT EXISTS doctor_cv_experience (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_cv_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  institution VARCHAR(255) NULL,
  period VARCHAR(255) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_cv_experience_order (doctor_cv_id, display_order),
  CONSTRAINT fk_cv_experience_cv FOREIGN KEY (doctor_cv_id) REFERENCES doctor_cvs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_cv_memberships
CREATE TABLE IF NOT EXISTS doctor_cv_memberships (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_cv_id BIGINT UNSIGNED NOT NULL,
  text VARCHAR(1000) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_cv_membership_order (doctor_cv_id, display_order),
  CONSTRAINT fk_cv_membership_cv FOREIGN KEY (doctor_cv_id) REFERENCES doctor_cvs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_cv_publications
CREATE TABLE IF NOT EXISTS doctor_cv_publications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_cv_id BIGINT UNSIGNED NOT NULL,
  text VARCHAR(1000) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_cv_publication_order (doctor_cv_id, display_order),
  CONSTRAINT fk_cv_publication_cv FOREIGN KEY (doctor_cv_id) REFERENCES doctor_cvs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_cv_qualifications
CREATE TABLE IF NOT EXISTS doctor_cv_qualifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_cv_id BIGINT UNSIGNED NOT NULL,
  degree VARCHAR(255) NOT NULL,
  institution VARCHAR(255) NULL,
  year VARCHAR(30) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_cv_qualification_order (doctor_cv_id, display_order),
  CONSTRAINT fk_cv_qualification_cv FOREIGN KEY (doctor_cv_id) REFERENCES doctor_cvs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- homepage_announcements
CREATE TABLE IF NOT EXISTS homepage_announcements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title_en VARCHAR(255) NOT NULL,
  title_bn VARCHAR(255) NULL,
  message_en TEXT NOT NULL,
  message_bn TEXT NULL,
  image_path VARCHAR(500) NULL,
  announcement_type VARCHAR(40) NOT NULL DEFAULT 'general',
  display_style VARCHAR(20) NOT NULL DEFAULT 'bar',
  button_text_en VARCHAR(120) NULL,
  button_text_bn VARCHAR(120) NULL,
  button_url VARCHAR(1000) NULL,
  priority INT NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  is_published TINYINT(1) NOT NULL DEFAULT 0,
  status VARCHAR(16) NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  start_at DATETIME NULL,
  expires_at DATETIME NULL,
  dismissal_mode VARCHAR(30) NOT NULL DEFAULT 'every_visit',
  dismissal_duration INT UNSIGNED NOT NULL DEFAULT 24,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ann_public (is_enabled, is_published, start_at, expires_at, display_order),
  KEY idx_ann_priority (priority, display_order),
  KEY idx_ann_status_schedule (status, start_at, expires_at, priority),
  CONSTRAINT fk_ann_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_ann_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patients
CREATE TABLE IF NOT EXISTS patients (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    register_number VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    name_bn VARCHAR(255) DEFAULT NULL,
    date_of_birth DATE DEFAULT NULL,
    gender ENUM('male', 'female', 'other') NOT NULL DEFAULT 'male',
    phone VARCHAR(50) DEFAULT NULL,
    email VARCHAR(255) DEFAULT NULL,
    address TEXT DEFAULT NULL,
    blood_group VARCHAR(10) DEFAULT NULL,
    weight DECIMAL(5,2) DEFAULT NULL,
    height DECIMAL(5,2) DEFAULT NULL COMMENT 'Height in cm',
    allergies JSON DEFAULT NULL,
    chronic_conditions JSON DEFAULT NULL,
    past_surgical_history TEXT DEFAULT NULL,
    patient_type ENUM('outdoor', 'indoor', 'emergency', 'admitted') NOT NULL DEFAULT 'outdoor',
    photo_url VARCHAR(500) DEFAULT NULL,
    status ENUM('Active', 'Inactive', 'Deceased') NOT NULL DEFAULT 'Active',
    registration_complete TINYINT(1) NOT NULL DEFAULT 0,
    archived_at DATETIME DEFAULT NULL,
    archived_by_user_id BIGINT UNSIGNED DEFAULT NULL,
    archive_reason TEXT DEFAULT NULL,
    archive_status VARCHAR(32) NOT NULL DEFAULT 'active',
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_patients_name (full_name),
    INDEX idx_patients_phone (phone),
    INDEX idx_patients_email (email),
    INDEX idx_patients_type (patient_type),
    INDEX idx_patients_status (status),
    INDEX idx_patients_created_by (created_by),
    INDEX idx_patients_archive_status (archive_status, archived_at),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (archived_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- family_history_risk
CREATE TABLE IF NOT EXISTS family_history_risk (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    relationship VARCHAR(64) NOT NULL,
    condition_name VARCHAR(255) NOT NULL,
    age_of_onset INT UNSIGNED NULL,
    source_of_information VARCHAR(255) NULL,
    review_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    recorded_by_user_id BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_family_history_patient (patient_id),
    KEY idx_family_history_condition (condition_name),
    CONSTRAINT fk_family_history_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_family_history_recorded_by FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_health_submissions
CREATE TABLE IF NOT EXISTS patient_health_submissions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    submitted_by_user_id BIGINT UNSIGNED NULL,
    submission_type VARCHAR(64) NOT NULL,
    submission_data TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    reviewed_by_user_id BIGINT UNSIGNED NULL,
    reviewed_at DATETIME NULL,
    reviewer_note TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_health_submission_patient_status (patient_id,status),
    KEY idx_health_submission_created (created_at),
    CONSTRAINT fk_health_submission_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_health_submission_submitted_by FOREIGN KEY (submitted_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_health_submission_reviewed_by FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_medical_history
CREATE TABLE IF NOT EXISTS patient_medical_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    category VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    source VARCHAR(32) NOT NULL DEFAULT 'patient',
    verification_status VARCHAR(32) NOT NULL DEFAULT 'patient_reported',
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    severity VARCHAR(32) NULL,
    reaction TEXT NULL,
    onset_date DATE NULL,
    recorded_date DATETIME NULL,
    encounter_id INT UNSIGNED NULL,
    relationship VARCHAR(64) NULL,
    recorded_by_user_id BIGINT UNSIGNED NULL,
    reviewed_by_user_id BIGINT UNSIGNED NULL,
    reviewed_at DATETIME NULL,
    source_key VARCHAR(64) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_patient_history_source (patient_id, source_key),
    KEY idx_patient_history_category_status (patient_id, category, status),
    KEY idx_patient_history_review (verification_status, recorded_date),
    CONSTRAINT fk_patient_history_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_patient_history_recorded_by FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_patient_history_reviewed_by FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_referrals
CREATE TABLE IF NOT EXISTS patient_referrals (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    referring_user_id BIGINT UNSIGNED NULL,
    referral_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    referral_reason TEXT NOT NULL,
    receiving_user_id BIGINT UNSIGNED NULL,
    receiving_facility VARCHAR(255) NULL,
    encounter_id INT UNSIGNED NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_patient_referrals_patient_status (patient_id,status),
    KEY idx_patient_referrals_date (referral_date),
    CONSTRAINT fk_patient_referral_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_patient_referral_referring_user FOREIGN KEY (referring_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_patient_referral_receiving_user FOREIGN KEY (receiving_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_referral_documents
CREATE TABLE IF NOT EXISTS patient_referral_documents (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    referral_id BIGINT UNSIGNED NOT NULL,
    patient_id BIGINT UNSIGNED NOT NULL,
    document_type VARCHAR(64) NOT NULL DEFAULT 'supporting_document',
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    stored_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size INT UNSIGNED NOT NULL,
    sha256 CHAR(64) NOT NULL,
    visibility VARCHAR(32) NOT NULL DEFAULT 'staff',
    uploaded_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_referral_document_hash (referral_id, sha256),
    KEY idx_referral_documents_referral (referral_id),
    KEY idx_referral_documents_patient (patient_id),
    CONSTRAINT fk_referral_document_referral FOREIGN KEY (referral_id) REFERENCES patient_referrals(id) ON DELETE RESTRICT,
    CONSTRAINT fk_referral_document_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_referral_document_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_referral_events
CREATE TABLE IF NOT EXISTS patient_referral_events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    referral_id BIGINT UNSIGNED NOT NULL,
    actor_user_id BIGINT UNSIGNED NULL,
    action VARCHAR(64) NOT NULL,
    previous_status VARCHAR(32) NULL,
    new_status VARCHAR(32) NULL,
    reason TEXT NULL,
    metadata TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_referral_events_referral (referral_id),
    KEY idx_referral_events_actor (actor_user_id),
    CONSTRAINT fk_referral_event_referral FOREIGN KEY (referral_id) REFERENCES patient_referrals(id) ON DELETE RESTRICT,
    CONSTRAINT fk_referral_event_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- site_settings
CREATE TABLE IF NOT EXISTS site_settings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(255) NOT NULL UNIQUE,
    setting_value JSON NOT NULL,
    setting_group VARCHAR(100) DEFAULT 'general',
    description TEXT DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by_actor_type VARCHAR(20) DEFAULT NULL,
    updated_by_actor_id BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ss_key (setting_key),
    INDEX idx_ss_group (setting_group),
    INDEX idx_ss_actor (updated_by_actor_type, updated_by_actor_id),
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- user_permission_overrides
CREATE TABLE IF NOT EXISTS user_permission_overrides (
  user_id BIGINT UNSIGNED NOT NULL,
  permission_id BIGINT UNSIGNED NOT NULL,
  effect VARCHAR(10) NOT NULL,
  assigned_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, permission_id),
  KEY ix_user_permission_overrides_permission (permission_id),
  CONSTRAINT chk_user_permission_override_effect CHECK (effect IN ('allow','deny')),
  CONSTRAINT fk_user_permission_overrides_permission FOREIGN KEY (permission_id) REFERENCES admin_permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- user_roles
CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT UNSIGNED NOT NULL,
  role_id BIGINT UNSIGNED NOT NULL,
  assigned_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, role_id),
  KEY ix_user_roles_role (role_id),
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES admin_roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- user_sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    refresh_token VARCHAR(255) DEFAULT NULL UNIQUE,
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    expires_at TIMESTAMP NOT NULL,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sessions_user (user_id),
    INDEX idx_sessions_token (token),
    INDEX idx_sessions_expires (expires_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- admissions
CREATE TABLE IF NOT EXISTS admissions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    admission_date DATETIME NOT NULL,
    discharge_date DATETIME DEFAULT NULL,
    ward VARCHAR(100) DEFAULT NULL,
    bed_number VARCHAR(50) DEFAULT NULL,
    department VARCHAR(100) DEFAULT NULL,
    admitting_doctor BIGINT UNSIGNED DEFAULT NULL,
    responsible_doctor_profile_id BIGINT UNSIGNED DEFAULT NULL,
    diagnosis_at_admission TEXT DEFAULT NULL,
    discharge_summary TEXT DEFAULT NULL,
    status ENUM('admitted', 'discharged', 'transferred') NOT NULL DEFAULT 'admitted',
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_adm_patient (patient_id),
    INDEX idx_adm_status (status),
    INDEX idx_adm_ward (ward),
    INDEX idx_admissions_responsible_doctor (responsible_doctor_profile_id),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (admitting_doctor) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (responsible_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- discharge_summaries
CREATE TABLE IF NOT EXISTS discharge_summaries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    admission_id BIGINT UNSIGNED NOT NULL,
    patient_id BIGINT UNSIGNED NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    admitting_diagnosis TEXT NULL,
    final_diagnosis TEXT NULL,
    procedures_text TEXT NULL,
    hospital_course TEXT NULL,
    discharge_medications JSON NULL,
    advice_text TEXT NULL,
    follow_up_date DATE NULL,
    discharge_date DATETIME NULL,
    created_by BIGINT UNSIGNED NULL,
    finalized_by BIGINT UNSIGNED NULL,
    finalized_at DATETIME NULL,
    withdrawn_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY ux_discharge_summary_admission (admission_id),
    KEY idx_discharge_summary_patient_status (patient_id,status),
    CONSTRAINT fk_discharge_summary_admission FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE RESTRICT,
    CONSTRAINT fk_discharge_summary_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_discharge_summary_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_discharge_summary_finalized_by FOREIGN KEY (finalized_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_handovers
CREATE TABLE IF NOT EXISTS patient_handovers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    admission_id BIGINT UNSIGNED NULL,
    handover_type VARCHAR(32) NOT NULL,
    shift_type VARCHAR(32) NOT NULL,
    shift_start DATETIME NULL,
    shift_end DATETIME NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    given_by_user_id BIGINT UNSIGNED NULL,
    taken_by_user_id BIGINT UNSIGNED NULL,
    acknowledged_at DATETIME NULL,
    acknowledged_by BIGINT UNSIGNED NULL,
    content_json JSON NULL,
    submitted_at DATETIME NULL,
    finalized_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_handover_patient_status (patient_id,status),
    KEY idx_handover_admission (admission_id),
    KEY idx_handover_given (given_by_user_id),
    KEY idx_handover_taken (taken_by_user_id),
    CONSTRAINT fk_patient_handover_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_patient_handover_admission FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    CONSTRAINT fk_patient_handover_giver FOREIGN KEY (given_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_patient_handover_taker FOREIGN KEY (taken_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_patient_handover_acknowledged_by FOREIGN KEY (acknowledged_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_handover_tasks
CREATE TABLE IF NOT EXISTS patient_handover_tasks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    handover_id BIGINT UNSIGNED NOT NULL,
    source_type VARCHAR(32) NOT NULL DEFAULT 'handover',
    source_id BIGINT UNSIGNED NULL,
    task_name VARCHAR(255) NOT NULL,
    task_type VARCHAR(32) NOT NULL DEFAULT 'task',
    assigned_role VARCHAR(32) NULL,
    due_at DATETIME NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    carried_over_from_id BIGINT UNSIGNED NULL,
    completed_at DATETIME NULL,
    completed_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_handover_task_handover_status (handover_id,status),
    KEY idx_handover_task_source (source_type,source_id),
    CONSTRAINT fk_handover_task_handover FOREIGN KEY (handover_id) REFERENCES patient_handovers(id) ON DELETE RESTRICT,
    CONSTRAINT fk_handover_task_carried_over FOREIGN KEY (carried_over_from_id) REFERENCES patient_handover_tasks(id) ON DELETE SET NULL,
    CONSTRAINT fk_handover_task_completed_by FOREIGN KEY (completed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ward_rounds
CREATE TABLE IF NOT EXISTS ward_rounds (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  patient_id BIGINT UNSIGNED NOT NULL,
  admission_id BIGINT UNSIGNED NULL,
  doctor_id BIGINT UNSIGNED NOT NULL,
  responsible_doctor_profile_id BIGINT UNSIGNED NULL,
  round_at DATETIME NOT NULL,
  general_condition VARCHAR(255) NULL,
  subjective TEXT NULL,
  examination TEXT NULL,
  progress TEXT NULL,
  assessment TEXT NULL,
  treatment_plan TEXT NULL,
  investigation_recommendations TEXT NULL,
  follow_up_plan TEXT NULL,
  additional_instructions TEXT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'draft',
  finalized_at DATETIME NULL,
  finalized_by BIGINT UNSIGNED NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_ward_round_admission_status (admission_id, status),
  KEY ix_ward_round_patient_round_at (patient_id, round_at),
  KEY ix_ward_round_doctor_round_at (doctor_id, round_at),
  KEY ix_ward_rounds_responsible_doctor (responsible_doctor_profile_id),
  CONSTRAINT fk_ward_round_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
  CONSTRAINT fk_ward_round_admission FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
  CONSTRAINT fk_ward_round_user FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_ward_round_responsible_doctor FOREIGN KEY (responsible_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
  CONSTRAINT fk_ward_round_finalized_by FOREIGN KEY (finalized_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_ward_round_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_ward_round_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ward_round_amendments
CREATE TABLE IF NOT EXISTS ward_round_amendments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ward_round_id BIGINT UNSIGNED NOT NULL,
  amendment TEXT NOT NULL,
  amended_content LONGTEXT NULL,
  amended_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_ward_round_amendments_round (ward_round_id, created_at),
  CONSTRAINT fk_ward_round_amendment_round FOREIGN KEY (ward_round_id) REFERENCES ward_rounds(id) ON DELETE RESTRICT,
  CONSTRAINT fk_ward_round_amendment_user FOREIGN KEY (amended_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- appointments
-- doctor_id uses users.id; doctor_profile_id uses doctor_profiles.id. A Visit is not an appointment.
CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    patient_name VARCHAR(255) DEFAULT NULL,
    patient_phone VARCHAR(50) DEFAULT NULL,
    doctor_id BIGINT UNSIGNED DEFAULT NULL,
    doctor_profile_id BIGINT UNSIGNED NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME DEFAULT NULL,
    serial_number INT DEFAULT NULL,
    request_number VARCHAR(32) DEFAULT NULL,
    idempotency_key VARCHAR(128) DEFAULT NULL,
    booking_source VARCHAR(32) NOT NULL DEFAULT 'staff',
    chamber_id BIGINT UNSIGNED DEFAULT NULL,
    chamber_name VARCHAR(255) DEFAULT NULL,
    type ENUM('regular', 'emergency', 'follow-up', 'consultation') NOT NULL DEFAULT 'regular',
    status VARCHAR(32) NOT NULL DEFAULT 'scheduled',
    chief_complaint TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    is_public_request TINYINT(1) NOT NULL DEFAULT 0,
    cancellation_reason VARCHAR(500) DEFAULT NULL,
    confirmed_at DATETIME DEFAULT NULL,
    cancelled_at DATETIME DEFAULT NULL,
    fee_snapshot DECIMAL(12,2) DEFAULT NULL,
    fee_category VARCHAR(32) DEFAULT NULL,
    fee_config_id BIGINT UNSIGNED DEFAULT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_appt_patient (patient_id),
    INDEX idx_appt_doctor (doctor_id),
    INDEX idx_appt_doctor_profile_date (doctor_profile_id, appointment_date, status),
    INDEX idx_appt_date (appointment_date),
    INDEX idx_appt_status (status),
    INDEX idx_appt_date_status (appointment_date, status),
    UNIQUE KEY uq_appointments_request_number (request_number),
    UNIQUE KEY uq_appointments_idempotency (idempotency_key),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE RESTRICT,
    FOREIGN KEY (chamber_id) REFERENCES doctor_chambers(id) ON DELETE SET NULL,
    FOREIGN KEY (fee_config_id) REFERENCES appointment_fee_config(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_appointment_status CHECK (status IN
        ('requested','pending','pending_confirmation','scheduled','confirmed','accepted','rejected',
         'rescheduled','waiting','checked_in','in_progress','completed','cancelled','no_show'))
) ENGINE=InnoDB;

-- appointment_notifications
CREATE TABLE IF NOT EXISTS appointment_notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  appointment_id BIGINT UNSIGNED NOT NULL,
  patient_id BIGINT UNSIGNED NULL,
  channel VARCHAR(32) NOT NULL,
  event_type VARCHAR(32) NOT NULL,
  recipient VARCHAR(100) NOT NULL,
  template_name VARCHAR(100) NULL,
  message_text TEXT NULL,
  delivery_status VARCHAR(32) NOT NULL DEFAULT 'pending',
  provider VARCHAR(100) NULL,
  provider_message_id VARCHAR(255) NULL,
  error_message TEXT NULL,
  sent_at DATETIME NULL,
  retry_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_appointment_notifications_status (delivery_status, created_at),
  KEY ix_appointment_notifications_appointment (appointment_id),
  CONSTRAINT fk_appointment_notification_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE RESTRICT,
  CONSTRAINT fk_appointment_notification_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- appointment_status_history
CREATE TABLE IF NOT EXISTS appointment_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  appointment_id BIGINT UNSIGNED NOT NULL,
  old_status VARCHAR(32) NULL,
  new_status VARCHAR(32) NOT NULL,
  changed_by BIGINT UNSIGNED NULL,
  change_reason VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_appointment_status_history_appointment (appointment_id, created_at),
  CONSTRAINT fk_appointment_status_history_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE RESTRICT,
  CONSTRAINT fk_appointment_status_history_user FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_referral_appointments
CREATE TABLE IF NOT EXISTS patient_referral_appointments (
    referral_id BIGINT UNSIGNED NOT NULL,
    appointment_id BIGINT UNSIGNED NOT NULL,
    created_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (referral_id, appointment_id),
    UNIQUE KEY uq_referral_appointment (appointment_id),
    KEY idx_referral_appointment_referral (referral_id),
    CONSTRAINT fk_referral_appointment_referral FOREIGN KEY (referral_id) REFERENCES patient_referrals(id) ON DELETE RESTRICT,
    CONSTRAINT fk_referral_appointment_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_referral_appointment_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED DEFAULT NULL,
    patient_id BIGINT UNSIGNED DEFAULT NULL,
    action ENUM('create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'print') NOT NULL,
    entity_type VARCHAR(100) NOT NULL COMMENT 'e.g., patient, prescription, payment',
    entity_id BIGINT UNSIGNED DEFAULT NULL,
    old_values JSON DEFAULT NULL,
    new_values JSON DEFAULT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_patient (patient_id),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_created (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- beds
CREATE TABLE IF NOT EXISTS beds (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ward VARCHAR(100) NOT NULL,
    bed_number VARCHAR(50) NOT NULL,
    bed_type ENUM('general', 'semi_private', 'private', 'icu', 'ccu', 'hdu') NOT NULL DEFAULT 'general',
    status ENUM('available', 'occupied', 'reserved', 'maintenance', 'cleaning') NOT NULL DEFAULT 'available',
    current_patient_id BIGINT UNSIGNED DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_bed_ward_number (ward, bed_number),
    INDEX idx_beds_status (status),
    INDEX idx_beds_ward (ward),
    FOREIGN KEY (current_patient_id) REFERENCES patients(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- chat_messages
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT UNSIGNED DEFAULT NULL,
    patient_id BIGINT UNSIGNED DEFAULT NULL,
    sender_id BIGINT UNSIGNED DEFAULT NULL,
    sender_user_id BIGINT UNSIGNED DEFAULT NULL,
    sender_patient_id BIGINT UNSIGNED DEFAULT NULL,
    sender_name VARCHAR(255) DEFAULT NULL,
    sender_type VARCHAR(32) DEFAULT NULL,
    message TEXT DEFAULT NULL,
    message_body TEXT DEFAULT NULL,
    message_type VARCHAR(32) NOT NULL DEFAULT 'text',
    file_url VARCHAR(500) DEFAULT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    client_key VARCHAR(64) DEFAULT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'sent',
    edited_at DATETIME DEFAULT NULL,
    deleted_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY ux_chat_client_key (conversation_id, client_key),
    INDEX idx_chat_patient (patient_id),
    INDEX idx_chat_sender (sender_id),
    INDEX idx_chat_created (created_at),
    INDEX idx_chat_message_conversation_created (conversation_id, created_at, id),
    FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE RESTRICT,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (sender_patient_id) REFERENCES patients(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- classroom_enrollments
CREATE TABLE IF NOT EXISTS classroom_enrollments (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            student_id BIGINT UNSIGNED NOT NULL,
            course_id BIGINT UNSIGNED NOT NULL,
            enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            completed_at TIMESTAMP NULL DEFAULT NULL,
            progress_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
            status ENUM('enrolled', 'completed', 'dropped') NOT NULL DEFAULT 'enrolled',
            last_accessed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY uk_enrollment_student_course (student_id, course_id),
            INDEX idx_enrollments_student (student_id),
            INDEX idx_enrollments_course (course_id),
            CONSTRAINT fk_ce_student FOREIGN KEY (student_id) REFERENCES classroom_students(id) ON DELETE CASCADE,
            CONSTRAINT fk_ce_course FOREIGN KEY (course_id) REFERENCES classroom_courses(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_lessons
CREATE TABLE IF NOT EXISTS classroom_lessons (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            course_id BIGINT UNSIGNED NOT NULL,
            module_id BIGINT UNSIGNED DEFAULT NULL,
            title VARCHAR(255) NOT NULL,
            content TEXT DEFAULT NULL,
            content_bn TEXT DEFAULT NULL,
            video_url VARCHAR(500) DEFAULT NULL,
            video_thumbnail_url VARCHAR(500) DEFAULT NULL,
            order_index INT UNSIGNED NOT NULL DEFAULT 0,
            is_published TINYINT(1) NOT NULL DEFAULT 1,
            is_free_preview TINYINT(1) NOT NULL DEFAULT 0,
            estimated_duration VARCHAR(50) DEFAULT NULL,
            resources_json JSON DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_lessons_course (course_id),
            INDEX idx_lessons_module (module_id),
            INDEX idx_lessons_order (course_id, order_index),
            CONSTRAINT fk_cl_course FOREIGN KEY (course_id) REFERENCES classroom_courses(id) ON DELETE CASCADE,
            CONSTRAINT fk_cl_module FOREIGN KEY (module_id) REFERENCES classroom_modules(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_quiz_attempts
CREATE TABLE IF NOT EXISTS classroom_quiz_attempts (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            student_id BIGINT UNSIGNED NOT NULL,
            quiz_id BIGINT UNSIGNED NOT NULL,
            score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
            percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
            passed TINYINT(1) NOT NULL DEFAULT 0,
            started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            submitted_at TIMESTAMP NULL DEFAULT NULL,
            time_taken_seconds INT UNSIGNED DEFAULT NULL,
            ip_address VARCHAR(45) DEFAULT NULL,
            user_agent TEXT DEFAULT NULL,
            INDEX idx_attempts_student (student_id),
            INDEX idx_attempts_quiz (quiz_id),
            INDEX idx_attempts_submitted (submitted_at),
            CONSTRAINT fk_cqa_student FOREIGN KEY (student_id) REFERENCES classroom_students(id) ON DELETE CASCADE,
            CONSTRAINT fk_cqa_quiz FOREIGN KEY (quiz_id) REFERENCES classroom_quizzes(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_quiz_options
CREATE TABLE IF NOT EXISTS classroom_quiz_options (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            question_id BIGINT UNSIGNED NOT NULL,
            option_text TEXT NOT NULL,
            option_text_bn TEXT DEFAULT NULL,
            is_correct TINYINT(1) NOT NULL DEFAULT 0,
            order_index INT UNSIGNED NOT NULL DEFAULT 0,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_options_question (question_id),
            INDEX idx_options_order (question_id, order_index),
            CONSTRAINT fk_cqo_question FOREIGN KEY (question_id) REFERENCES classroom_quiz_questions(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_schedule_exceptions
CREATE TABLE IF NOT EXISTS doctor_schedule_exceptions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_profile_id BIGINT UNSIGNED NOT NULL,
  chamber_id BIGINT UNSIGNED NULL,
  exception_date DATE NOT NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  exception_type VARCHAR(32) NOT NULL,
  reason VARCHAR(500) NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_doctor_schedule_exception (doctor_profile_id, exception_date),
  CONSTRAINT fk_doctor_schedule_exception_profile
    FOREIGN KEY (doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_doctor_schedule_exception_chamber
    FOREIGN KEY (chamber_id) REFERENCES doctor_chambers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- doctor_schedules
CREATE TABLE IF NOT EXISTS doctor_schedules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  doctor_profile_id BIGINT UNSIGNED NOT NULL,
  chamber_id BIGINT UNSIGNED NULL,
  weekday TINYINT UNSIGNED NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  appointment_duration_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 15,
  session_capacity INT UNSIGNED NOT NULL DEFAULT 1,
  effective_start_date DATE NULL,
  effective_end_date DATE NULL,
  availability_status VARCHAR(32) NOT NULL DEFAULT 'available',
  booking_limit INT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_doctor_schedules_profile_day (doctor_profile_id, weekday, is_active),
  KEY ix_doctor_schedules_chamber (chamber_id),
  CONSTRAINT fk_doctor_schedules_profile
    FOREIGN KEY (doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_doctor_schedules_chamber
    FOREIGN KEY (chamber_id) REFERENCES doctor_chambers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- invoices
CREATE TABLE IF NOT EXISTS invoices (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    invoice_date DATE NOT NULL,
    due_date DATE DEFAULT NULL,
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tax DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    due_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    source_module VARCHAR(64) DEFAULT NULL,
    source_record_id BIGINT UNSIGNED DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_inv_patient (patient_id),
    INDEX idx_invoices_status_date (status, invoice_date),
    INDEX idx_inv_status (status),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED DEFAULT NULL COMMENT 'NULL = broadcast to all',
    patient_id BIGINT UNSIGNED DEFAULT NULL,
    type ENUM('alert', 'reminder', 'handover', 'lab_result', 'appointment', 'system', 'message') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT DEFAULT NULL,
    severity ENUM('info', 'warning', 'critical', 'emergency') NOT NULL DEFAULT 'info',
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    is_dismissed TINYINT(1) NOT NULL DEFAULT 0,
    link_url VARCHAR(500) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_patient (patient_id),
    INDEX idx_notif_read (is_read),
    INDEX idx_notif_type (type),
    INDEX idx_notif_created (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- patient_consultants
CREATE TABLE IF NOT EXISTS patient_consultants (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    consultant_id BIGINT UNSIGNED NOT NULL,
    assigned_by BIGINT UNSIGNED DEFAULT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    INDEX idx_pc_patient (patient_id),
    INDEX idx_pc_consultant (consultant_id),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (consultant_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- patient_login
CREATE TABLE IF NOT EXISTS patient_login (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id      BIGINT UNSIGNED NOT NULL UNIQUE,
    phone           VARCHAR(50) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255) DEFAULT NULL,
    name_bn         VARCHAR(255) DEFAULT NULL,
    status          ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    last_login_at   TIMESTAMP NULL DEFAULT NULL,
    approved_by     BIGINT UNSIGNED DEFAULT NULL,
    approved_at     TIMESTAMP NULL DEFAULT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pl_phone (phone),
    INDEX idx_pl_status (status),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- payments
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED DEFAULT NULL,
    payment_type VARCHAR(32) NOT NULL,
    payment_method VARCHAR(32) NOT NULL DEFAULT 'cash',
    amount DECIMAL(12,2) NOT NULL,
    discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    net_amount DECIMAL(12,2) GENERATED ALWAYS AS (amount - discount) STORED,
    reference_number VARCHAR(100) DEFAULT NULL,
    transaction_reference VARCHAR(64) DEFAULT NULL,
    external_reference VARCHAR(128) DEFAULT NULL,
    source VARCHAR(64) NOT NULL DEFAULT 'manual',
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    unallocated_amount DECIMAL(12,2) DEFAULT NULL,
    idempotency_key VARCHAR(128) DEFAULT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'completed',
    payment_date DATETIME NOT NULL,
    notes TEXT DEFAULT NULL,
    received_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pay_patient (patient_id),
    INDEX idx_pay_date (payment_date),
    INDEX idx_pay_type (payment_type),
    INDEX idx_pay_receiver (received_by),
    INDEX idx_payments_status_date (status, payment_date),
    UNIQUE KEY uq_payments_idempotency (idempotency_key),
    UNIQUE KEY uq_payments_transaction_reference (transaction_reference),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL,
    FOREIGN KEY (received_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- visits
-- Canonical clinical encounter. patient_id is mandatory; appointment_id is optional and non-unique.
-- created_by references users.id; responsible_doctor_profile_id references doctor_profiles.id.
-- vital_signs JSON is legacy-readable data; new observations belong in the structured vital_signs table.
CREATE TABLE IF NOT EXISTS visits (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    appointment_id BIGINT UNSIGNED DEFAULT NULL,
    responsible_doctor_profile_id BIGINT UNSIGNED DEFAULT NULL,
    visit_type ENUM('outpatient', 'inpatient', 'emergency', 'follow-up', 'admitted') NOT NULL DEFAULT 'outpatient',
    visit_date DATE NOT NULL,
    chief_complaint TEXT DEFAULT NULL,
    vital_signs JSON DEFAULT NULL,
    history_of_present_illness TEXT DEFAULT NULL,
    physical_examination TEXT DEFAULT NULL,
    diagnosis TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    clinical_context JSON DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    deleted_at DATETIME DEFAULT NULL,
    deleted_by_user_id BIGINT UNSIGNED DEFAULT NULL,
    deletion_reason TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_visits_patient (patient_id),
    INDEX idx_visits_appointment (appointment_id),
    INDEX idx_visits_responsible_doctor (responsible_doctor_profile_id, visit_date),
    INDEX idx_visits_date (visit_date),
    INDEX idx_visits_type (visit_type),
    INDEX idx_visits_doctor (created_by),
    INDEX idx_visits_deleted (deleted_at, patient_id),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    FOREIGN KEY (responsible_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (deleted_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- classroom_class_schedules
CREATE TABLE IF NOT EXISTS classroom_class_schedules (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            course_id BIGINT UNSIGNED DEFAULT NULL,
            lesson_id BIGINT UNSIGNED DEFAULT NULL,
            title VARCHAR(255) NOT NULL,
            subject VARCHAR(255) DEFAULT NULL,
            topic VARCHAR(255) DEFAULT NULL,
            instructor_name VARCHAR(255) DEFAULT NULL,
            class_date DATE NOT NULL,
            start_time TIME NOT NULL,
            end_time TIME NOT NULL,
            class_type ENUM('online','offline','recorded') NOT NULL DEFAULT 'online',
            meeting_url VARCHAR(1000) DEFAULT NULL,
            venue VARCHAR(500) DEFAULT NULL,
            description TEXT DEFAULT NULL,
            preparation_instructions TEXT DEFAULT NULL,
            is_published TINYINT(1) NOT NULL DEFAULT 0,
            is_public TINYINT(1) NOT NULL DEFAULT 1,
            status ENUM('upcoming','ongoing','completed','cancelled') NOT NULL DEFAULT 'upcoming',
            created_by BIGINT UNSIGNED NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_class_date (class_date, start_time),
            INDEX idx_class_public (is_published, is_public),
            CONSTRAINT fk_schedule_course FOREIGN KEY (course_id) REFERENCES classroom_courses(id) ON DELETE SET NULL,
            CONSTRAINT fk_schedule_lesson FOREIGN KEY (lesson_id) REFERENCES classroom_lessons(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_lesson_progress
CREATE TABLE IF NOT EXISTS classroom_lesson_progress (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            enrollment_id BIGINT UNSIGNED NOT NULL,
            lesson_id BIGINT UNSIGNED NOT NULL,
            completed TINYINT(1) NOT NULL DEFAULT 0,
            progress_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
            last_accessed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            completed_at TIMESTAMP NULL DEFAULT NULL,
            UNIQUE KEY uk_progress_enrollment_lesson (enrollment_id, lesson_id),
            INDEX idx_progress_enrollment (enrollment_id),
            INDEX idx_progress_lesson (lesson_id),
            CONSTRAINT fk_clp_enrollment FOREIGN KEY (enrollment_id) REFERENCES classroom_enrollments(id) ON DELETE CASCADE,
            CONSTRAINT fk_clp_lesson FOREIGN KEY (lesson_id) REFERENCES classroom_lessons(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_quiz_student_answers
CREATE TABLE IF NOT EXISTS classroom_quiz_student_answers (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            attempt_id BIGINT UNSIGNED NOT NULL,
            question_id BIGINT UNSIGNED NOT NULL,
            selected_option_id BIGINT UNSIGNED DEFAULT NULL,
            is_correct TINYINT(1) NOT NULL DEFAULT 0,
            answered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uk_answer_attempt_question (attempt_id, question_id),
            INDEX idx_answers_attempt (attempt_id),
            INDEX idx_answers_question (question_id),
            CONSTRAINT fk_cqsa_attempt FOREIGN KEY (attempt_id) REFERENCES classroom_quiz_attempts(id) ON DELETE CASCADE,
            CONSTRAINT fk_cqsa_question FOREIGN KEY (question_id) REFERENCES classroom_quiz_questions(id) ON DELETE CASCADE,
            CONSTRAINT fk_cqsa_option FOREIGN KEY (selected_option_id) REFERENCES classroom_quiz_options(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- classroom_resources
CREATE TABLE IF NOT EXISTS classroom_resources (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            lesson_id BIGINT UNSIGNED DEFAULT NULL,
            course_id BIGINT UNSIGNED DEFAULT NULL,
            filename VARCHAR(500) NOT NULL,
            original_name VARCHAR(500) NOT NULL,
            path VARCHAR(500) NOT NULL,
            mime_type VARCHAR(100) NOT NULL,
            size_bytes BIGINT UNSIGNED NOT NULL,
            uploaded_by BIGINT UNSIGNED NOT NULL,
            upload_type ENUM('pdf', 'image', 'document', 'video', 'link') NOT NULL DEFAULT 'pdf',
            title VARCHAR(255) DEFAULT NULL,
            description TEXT DEFAULT NULL,
            download_count INT UNSIGNED NOT NULL DEFAULT 0,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_resources_lesson (lesson_id),
            INDEX idx_resources_course (course_id),
            INDEX idx_resources_uploaded_by (uploaded_by),
            CONSTRAINT fk_cr_lesson FOREIGN KEY (lesson_id) REFERENCES classroom_lessons(id) ON DELETE CASCADE,
            CONSTRAINT fk_cr_course FOREIGN KEY (course_id) REFERENCES classroom_courses(id) ON DELETE SET NULL,
            CONSTRAINT fk_cr_user FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- clinical_notes
CREATE TABLE IF NOT EXISTS clinical_notes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    visit_id BIGINT UNSIGNED DEFAULT NULL,
    admission_id BIGINT UNSIGNED DEFAULT NULL,
    note_type VARCHAR(64) NOT NULL DEFAULT 'soap',
    note_date DATE DEFAULT NULL,
    state VARCHAR(32) NOT NULL DEFAULT 'none',
    subjective TEXT DEFAULT NULL,
    objective TEXT DEFAULT NULL,
    assessment TEXT DEFAULT NULL,
    plan TEXT DEFAULT NULL,
    additional_notes TEXT DEFAULT NULL,
    author_role VARCHAR(32) DEFAULT NULL,
    original_note_id BIGINT UNSIGNED DEFAULT NULL,
    amended_at DATETIME DEFAULT NULL,
    amendment_reason TEXT DEFAULT NULL,
    patient_visible TINYINT(1) NOT NULL DEFAULT 0,
    finalized_at DATETIME DEFAULT NULL,
    finalized_by BIGINT UNSIGNED DEFAULT NULL,
    signed_by BIGINT UNSIGNED DEFAULT NULL,
    signed_at DATETIME DEFAULT NULL,
    deleted_at DATETIME DEFAULT NULL,
    deleted_by BIGINT UNSIGNED DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cn_patient (patient_id),
    INDEX idx_clinical_notes_patient_date (patient_id, note_date),
    INDEX idx_cn_visit (visit_id),
    INDEX idx_clinical_notes_admission (admission_id),
    INDEX idx_clinical_notes_deleted (deleted_at, patient_id),
    INDEX idx_cn_type (note_type),
    INDEX idx_cn_doctor (created_by),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE RESTRICT,
    FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE RESTRICT,
    FOREIGN KEY (original_note_id) REFERENCES clinical_notes(id) ON DELETE SET NULL,
    FOREIGN KEY (finalized_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (signed_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (deleted_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- procedure_orders
-- encounter_id is retained as an unresolved legacy identifier and intentionally has no Visit FK.
CREATE TABLE IF NOT EXISTS procedure_orders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    procedure_id BIGINT UNSIGNED NULL,
    procedure_name_snapshot VARCHAR(255) NOT NULL,
    procedure_code_snapshot VARCHAR(64) NULL,
    ordering_provider_id BIGINT UNSIGNED NULL,
    performing_provider_id BIGINT UNSIGNED NULL,
    appointment_id BIGINT UNSIGNED NULL,
    admission_id BIGINT UNSIGNED NULL,
    encounter_id INT UNSIGNED NULL,
    clinical_indication TEXT NULL,
    planned_at DATETIME NULL,
    performed_at DATETIME NULL,
    clinical_status VARCHAR(32) NOT NULL DEFAULT 'ordered',
    fee_snapshot DECIMAL(12,2) NOT NULL DEFAULT 0,
    fee_config_id BIGINT UNSIGNED NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    priority VARCHAR(32) NOT NULL DEFAULT 'routine',
    department VARCHAR(100) NULL,
    location VARCHAR(255) NULL,
    consent_required TINYINT(1) NOT NULL DEFAULT 0,
    consent_status VARCHAR(32) NOT NULL DEFAULT 'not_recorded',
    consent_document_ref VARCHAR(500) NULL,
    consent_recorded_by BIGINT UNSIGNED NULL,
    consent_recorded_at DATETIME NULL,
    pre_procedure_assessment_ref VARCHAR(255) NULL,
    supporting_staff TEXT NULL,
    reviewed_by BIGINT UNSIGNED NULL,
    reviewed_at DATETIME NULL,
    scheduled_by BIGINT UNSIGNED NULL,
    scheduled_at DATETIME NULL,
    reschedule_reason TEXT NULL,
    postponed_at DATETIME NULL,
    not_performed_reason TEXT NULL,
    entered_in_error_reason TEXT NULL,
    performed_clinician_id BIGINT UNSIGNED NULL,
    clinical_note_id BIGINT UNSIGNED NULL,
    follow_up_instructions TEXT NULL,
    patient_visible TINYINT(1) NOT NULL DEFAULT 0,
    finalized_by BIGINT UNSIGNED NULL,
    finalized_at DATETIME NULL,
    cancellation_reason TEXT NULL,
    cancellation_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
    cancelled_by BIGINT UNSIGNED NULL,
    cancelled_at DATETIME NULL,
    created_by BIGINT UNSIGNED NULL,
    updated_by BIGINT UNSIGNED NULL,
    idempotency_key VARCHAR(128) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_procedure_orders_patient (patient_id),
    KEY idx_procedure_orders_procedure (procedure_id),
    KEY idx_procedure_orders_provider (performing_provider_id),
    KEY idx_procedure_orders_status (clinical_status),
    KEY idx_procedure_orders_planned (planned_at),
    KEY idx_procedure_orders_appointment (appointment_id),
    UNIQUE KEY uq_procedure_order_idempotency (idempotency_key),
    CONSTRAINT fk_procedure_order_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_procedure_order_catalogue FOREIGN KEY (procedure_id) REFERENCES procedure_catalogue(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_ordering_user FOREIGN KEY (ordering_provider_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_performing_user FOREIGN KEY (performing_provider_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_admission FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_clinical_note FOREIGN KEY (clinical_note_id) REFERENCES clinical_notes(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_consent_user FOREIGN KEY (consent_recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_scheduler FOREIGN KEY (scheduled_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_performed_clinician FOREIGN KEY (performed_clinician_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_finalizer FOREIGN KEY (finalized_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_cancelled_by FOREIGN KEY (cancelled_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_order_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- procedure_events
CREATE TABLE IF NOT EXISTS procedure_events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    procedure_order_id BIGINT UNSIGNED NOT NULL,
    actor_user_id BIGINT UNSIGNED NULL,
    action VARCHAR(64) NOT NULL,
    previous_status VARCHAR(32) NULL,
    new_status VARCHAR(32) NULL,
    reason TEXT NULL,
    metadata TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_procedure_events_order (procedure_order_id),
    KEY idx_procedure_events_actor (actor_user_id),
    KEY idx_procedure_events_created (created_at),
    CONSTRAINT fk_procedure_event_order FOREIGN KEY (procedure_order_id) REFERENCES procedure_orders(id) ON DELETE RESTRICT,
    CONSTRAINT fk_procedure_event_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- procedure_documentation
CREATE TABLE IF NOT EXISTS procedure_documentation (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    procedure_order_id BIGINT UNSIGNED NOT NULL,
    clinical_note_id BIGINT UNSIGNED NULL,
    performed_at DATETIME NULL,
    performing_clinician_id BIGINT UNSIGNED NULL,
    supporting_staff TEXT NULL,
    pre_procedure_assessment_ref VARCHAR(255) NULL,
    consent_status VARCHAR(32) NULL,
    consent_document_ref VARCHAR(500) NULL,
    findings TEXT NULL,
    technique TEXT NULL,
    outcome TEXT NULL,
    complications TEXT NULL,
    post_procedure_condition TEXT NULL,
    follow_up_instructions TEXT NULL,
    documentation_state VARCHAR(32) NOT NULL DEFAULT 'draft',
    patient_visible TINYINT(1) NOT NULL DEFAULT 0,
    original_documentation_id BIGINT UNSIGNED NULL,
    amendment_reason TEXT NULL,
    created_by BIGINT UNSIGNED NULL,
    finalized_by BIGINT UNSIGNED NULL,
    finalized_at DATETIME NULL,
    amended_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_procedure_documentation_order (procedure_order_id),
    KEY idx_procedure_documentation_note (clinical_note_id),
    KEY idx_procedure_documentation_state (documentation_state),
    CONSTRAINT fk_procedure_documentation_order FOREIGN KEY (procedure_order_id) REFERENCES procedure_orders(id) ON DELETE RESTRICT,
    CONSTRAINT fk_procedure_documentation_note FOREIGN KEY (clinical_note_id) REFERENCES clinical_notes(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_documentation_original FOREIGN KEY (original_documentation_id) REFERENCES procedure_documentation(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_documentation_clinician FOREIGN KEY (performing_clinician_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_documentation_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_documentation_finalizer FOREIGN KEY (finalized_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- investigations
-- encounter_id is a legacy compatibility field with an unverified namespace; visit_id is canonical.
CREATE TABLE IF NOT EXISTS investigations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    visit_id BIGINT UNSIGNED DEFAULT NULL,
    appointment_id BIGINT UNSIGNED DEFAULT NULL,
    admission_id BIGINT UNSIGNED DEFAULT NULL,
    test_id BIGINT UNSIGNED DEFAULT NULL,
    encounter_id INT UNSIGNED DEFAULT NULL,
    test_name VARCHAR(255) NOT NULL,
    test_category VARCHAR(100) DEFAULT NULL,
    instructions TEXT DEFAULT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ordered',
    source_type VARCHAR(32) NOT NULL DEFAULT 'opd',
    priority VARCHAR(32) NOT NULL DEFAULT 'routine',
    ordering_doctor_profile_id BIGINT UNSIGNED DEFAULT NULL,
    result TEXT DEFAULT NULL,
    result_date DATETIME DEFAULT NULL,
    ordered_by BIGINT UNSIGNED DEFAULT NULL,
    ordered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    cancelled_at DATETIME DEFAULT NULL,
    cancelled_by BIGINT UNSIGNED DEFAULT NULL,
    cancellation_reason TEXT DEFAULT NULL,
    price_snapshot DECIMAL(12,2) DEFAULT NULL,
    payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
    invoice_id BIGINT UNSIGNED DEFAULT NULL,
    result_entered_by BIGINT UNSIGNED DEFAULT NULL,
    result_entered_at DATETIME DEFAULT NULL,
    verified_by BIGINT UNSIGNED DEFAULT NULL,
    verified_at DATETIME DEFAULT NULL,
    released_at DATETIME DEFAULT NULL,
    released_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_inv_patient (patient_id),
    INDEX idx_inv_visit (visit_id),
    INDEX idx_investigation_appointment (appointment_id),
    INDEX idx_investigation_admission (admission_id),
    INDEX idx_inv_status (status),
    INDEX idx_investigation_payment (payment_status, status),
    INDEX idx_investigations_ordering_doctor (ordering_doctor_profile_id),
    CONSTRAINT fk_investigation_catalogue FOREIGN KEY (test_id) REFERENCES investigation_catalogue(id) ON DELETE SET NULL,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE RESTRICT,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    FOREIGN KEY (ordered_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (ordering_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    FOREIGN KEY (cancelled_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE SET NULL,
    FOREIGN KEY (result_entered_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (released_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- investigation_events
CREATE TABLE IF NOT EXISTS investigation_events (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    investigation_id BIGINT UNSIGNED NOT NULL,
    actor_user_id BIGINT UNSIGNED NULL,
    action VARCHAR(64) NOT NULL,
    previous_status VARCHAR(32) NULL,
    new_status VARCHAR(32) NULL,
    reason TEXT NULL,
    metadata TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_investigation_events_order (investigation_id),
    KEY idx_investigation_events_actor (actor_user_id),
    KEY idx_investigation_events_created (created_at),
    CONSTRAINT fk_investigation_event_order FOREIGN KEY (investigation_id) REFERENCES investigations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_investigation_event_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- investigation_result_versions
CREATE TABLE IF NOT EXISTS investigation_result_versions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    investigation_id BIGINT UNSIGNED NOT NULL,
    parameter_name VARCHAR(255) NULL,
    result_value TEXT NULL,
    unit VARCHAR(100) NULL,
    reference_range VARCHAR(255) NULL,
    narrative TEXT NULL,
    entered_by BIGINT UNSIGNED NULL,
    entered_at DATETIME NULL,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'unverified',
    verified_by BIGINT UNSIGNED NULL,
    verified_at DATETIME NULL,
    released_at DATETIME NULL,
    attachment_url VARCHAR(500) NULL,
    attachment_name VARCHAR(255) NULL,
    version_number INT UNSIGNED NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_investigation_versions_order (investigation_id),
    KEY idx_investigation_versions_verification (verification_status),
    KEY idx_investigation_versions_release (released_at),
    CONSTRAINT fk_investigation_version_order FOREIGN KEY (investigation_id) REFERENCES investigations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_investigation_version_entered_by FOREIGN KEY (entered_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_investigation_version_verified_by FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- investigation_samples
CREATE TABLE IF NOT EXISTS investigation_samples (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    investigation_id BIGINT UNSIGNED NOT NULL,
    sample_type VARCHAR(100) NULL,
    collection_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    collected_at DATETIME NULL,
    collected_by BIGINT UNSIGNED NULL,
    sample_reference VARCHAR(100) NULL,
    condition_note TEXT NULL,
    rejection_reason TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_investigation_samples_order (investigation_id),
    KEY idx_investigation_samples_status (collection_status),
    CONSTRAINT fk_investigation_sample_order FOREIGN KEY (investigation_id) REFERENCES investigations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_investigation_sample_collector FOREIGN KEY (collected_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- invoice_items
CREATE TABLE IF NOT EXISTS invoice_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT UNSIGNED NOT NULL,
    item_type VARCHAR(32) NOT NULL DEFAULT 'other',
    description VARCHAR(500) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    total_price DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    item_total DECIMAL(12,2) DEFAULT NULL,
    discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    source_module VARCHAR(64) DEFAULT NULL,
    source_record_id BIGINT UNSIGNED DEFAULT NULL,
    service_date DATE DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    INDEX idx_invi_invoice (invoice_id),
    INDEX idx_invoice_items_source (source_module, invoice_id),
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- investigation_financial_links
CREATE TABLE IF NOT EXISTS investigation_financial_links (
    investigation_id BIGINT UNSIGNED NOT NULL,
    invoice_id BIGINT UNSIGNED NOT NULL,
    invoice_item_id BIGINT UNSIGNED NULL,
    fee_snapshot DECIMAL(12,2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    created_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (investigation_id),
    KEY idx_investigation_financial_invoice (invoice_id),
    KEY idx_investigation_financial_item (invoice_item_id),
    CONSTRAINT fk_investigation_financial_order FOREIGN KEY (investigation_id) REFERENCES investigations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_investigation_financial_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT,
    CONSTRAINT fk_investigation_financial_item FOREIGN KEY (invoice_item_id) REFERENCES invoice_items(id) ON DELETE SET NULL,
    CONSTRAINT fk_investigation_financial_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- procedure_financial_links
CREATE TABLE IF NOT EXISTS procedure_financial_links (
    procedure_order_id BIGINT UNSIGNED NOT NULL,
    invoice_id BIGINT UNSIGNED NOT NULL,
    invoice_item_id BIGINT UNSIGNED NULL,
    fee_snapshot DECIMAL(12,2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'BDT',
    created_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (procedure_order_id),
    UNIQUE KEY uq_procedure_financial_invoice (invoice_id),
    KEY idx_procedure_financial_item (invoice_item_id),
    CONSTRAINT fk_procedure_financial_order FOREIGN KEY (procedure_order_id) REFERENCES procedure_orders(id) ON DELETE RESTRICT,
    CONSTRAINT fk_procedure_financial_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT,
    CONSTRAINT fk_procedure_financial_item FOREIGN KEY (invoice_item_id) REFERENCES invoice_items(id) ON DELETE SET NULL,
    CONSTRAINT fk_procedure_financial_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_record_access_requests
-- Proposed schema support for patient-authorized cross-doctor access; corresponding API enforcement is not implemented.
CREATE TABLE IF NOT EXISTS patient_record_access_requests (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, patient_id BIGINT UNSIGNED NOT NULL, requester_doctor_profile_id BIGINT UNSIGNED NOT NULL, requested_by_user_id BIGINT UNSIGNED NOT NULL, purpose TEXT NOT NULL, requested_scope VARCHAR(32) NOT NULL DEFAULT 'all_clinical', visit_id BIGINT UNSIGNED NULL, requested_expires_at DATETIME NULL, status VARCHAR(24) NOT NULL DEFAULT 'pending', decided_by_patient_login_id BIGINT UNSIGNED NULL, decided_at DATETIME NULL, decision_note TEXT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (id), KEY idx_record_access_request_patient_status (patient_id,status,created_at), KEY idx_record_access_request_doctor (requester_doctor_profile_id,status), KEY idx_record_access_request_visit (visit_id), CONSTRAINT fk_record_access_request_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_request_doctor FOREIGN KEY (requester_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_request_user FOREIGN KEY (requested_by_user_id) REFERENCES users(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_request_patient_login FOREIGN KEY (decided_by_patient_login_id) REFERENCES patient_login(id) ON DELETE SET NULL, CONSTRAINT fk_record_access_request_visit FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE SET NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_sessions
CREATE TABLE IF NOT EXISTS patient_sessions (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_login_id BIGINT UNSIGNED NOT NULL,
    token           VARCHAR(255) NOT NULL UNIQUE,
    refresh_token   VARCHAR(255) DEFAULT NULL UNIQUE,
    ip_address      VARCHAR(45) DEFAULT NULL,
    user_agent      TEXT DEFAULT NULL,
    expires_at      TIMESTAMP NOT NULL,
    last_activity   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ps_token (token),
    INDEX idx_ps_expires (expires_at),
    FOREIGN KEY (patient_login_id) REFERENCES patient_login(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- payment_invoices
CREATE TABLE IF NOT EXISTS payment_invoices (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    payment_id BIGINT UNSIGNED NOT NULL,
    invoice_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    INDEX idx_pi_payment (payment_id),
    INDEX idx_pi_invoice (invoice_id),
    FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE RESTRICT,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- prescriptions
CREATE TABLE IF NOT EXISTS prescriptions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    visit_id BIGINT UNSIGNED DEFAULT NULL,
    appointment_id BIGINT UNSIGNED DEFAULT NULL,
    admission_id BIGINT UNSIGNED DEFAULT NULL,
    prescription_date DATE NOT NULL,
    diagnosis TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    source_type VARCHAR(32) NOT NULL DEFAULT 'opd',
    draft_owner_user_id BIGINT UNSIGNED DEFAULT NULL,
    prescribed_by BIGINT UNSIGNED DEFAULT NULL,
    prescribing_doctor_profile_id BIGINT UNSIGNED DEFAULT NULL,
    signing_doctor_profile_id BIGINT UNSIGNED DEFAULT NULL,
    approved_by BIGINT UNSIGNED DEFAULT NULL,
    approved_at DATETIME DEFAULT NULL,
    rejected_by BIGINT UNSIGNED DEFAULT NULL,
    rejected_at DATETIME DEFAULT NULL,
    rejection_feedback TEXT DEFAULT NULL,
    signed_by BIGINT UNSIGNED DEFAULT NULL,
    signed_at DATETIME DEFAULT NULL,
    cancelled_by BIGINT UNSIGNED DEFAULT NULL,
    cancelled_at DATETIME DEFAULT NULL,
    cancellation_reason TEXT DEFAULT NULL,
    amended_from_id BIGINT UNSIGNED DEFAULT NULL,
    superseded_by_id BIGINT UNSIGNED DEFAULT NULL,
    submitted_at DATETIME DEFAULT NULL,
    valid_until DATE DEFAULT NULL,
    advice TEXT DEFAULT NULL,
    follow_up_date DATE DEFAULT NULL,
    clinical_notes TEXT DEFAULT NULL,
    reference_number VARCHAR(64) DEFAULT NULL,
    issued_at DATETIME DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_rx_patient (patient_id),
    INDEX idx_rx_visit (visit_id),
    INDEX idx_prescriptions_appointment (appointment_id),
    INDEX idx_prescriptions_admission (admission_id),
    INDEX idx_rx_date (prescription_date),
    INDEX idx_rx_doctor (created_by),
    INDEX idx_prescriptions_status (status),
    INDEX idx_prescriptions_patient_status (patient_id, status),
    INDEX idx_prescriptions_draft_owner (draft_owner_user_id),
    INDEX idx_prescriptions_prescribing_doctor (prescribing_doctor_profile_id),
    INDEX idx_prescriptions_signing_doctor (signing_doctor_profile_id),
    UNIQUE KEY uq_prescriptions_reference (reference_number),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE RESTRICT,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    FOREIGN KEY (draft_owner_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (prescribed_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (prescribing_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    FOREIGN KEY (signing_doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (rejected_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (signed_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (cancelled_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (amended_from_id) REFERENCES prescriptions(id) ON DELETE SET NULL,
    FOREIGN KEY (superseded_by_id) REFERENCES prescriptions(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- vital_signs
CREATE TABLE IF NOT EXISTS vital_signs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT UNSIGNED NOT NULL,
    visit_id BIGINT UNSIGNED DEFAULT NULL,
    admission_id BIGINT UNSIGNED DEFAULT NULL,
    blood_pressure_systolic INT DEFAULT NULL,
    blood_pressure_diastolic INT DEFAULT NULL,
    pulse INT DEFAULT NULL,
    temperature DECIMAL(4,1) DEFAULT NULL,
    oxygen_saturation INT DEFAULT NULL,
    respiratory_rate INT DEFAULT NULL,
    weight DECIMAL(5,2) DEFAULT NULL,
    height DECIMAL(5,2) DEFAULT NULL,
    bmi DECIMAL(4,1) GENERATED ALWAYS AS (
        CASE WHEN weight IS NOT NULL AND height IS NOT NULL AND height > 0
             THEN ROUND(weight / ((height/100) * (height/100)), 1)
             ELSE NULL END
    ) STORED,
    status VARCHAR(32) NOT NULL DEFAULT 'valid',
    corrected_by BIGINT UNSIGNED DEFAULT NULL,
    corrected_at DATETIME DEFAULT NULL,
    correction_reason TEXT DEFAULT NULL,
    original_values TEXT DEFAULT NULL,
    idempotency_key VARCHAR(128) DEFAULT NULL,
    recorded_by BIGINT UNSIGNED DEFAULT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_vitals_patient (patient_id),
    INDEX idx_vitals_visit (visit_id),
    INDEX idx_vitals_patient_recorded (patient_id, recorded_at),
    INDEX idx_vitals_status_recorded (status, recorded_at),
    UNIQUE KEY uq_vitals_idempotency (idempotency_key),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE RESTRICT,
    FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (corrected_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- investigation_results
-- is_abnormal remains available for current read queries; current result writers do not calculate it.
CREATE TABLE IF NOT EXISTS investigation_results (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    investigation_id BIGINT UNSIGNED NOT NULL,
    parameter_name VARCHAR(255) DEFAULT NULL,
    result_value TEXT DEFAULT NULL,
    reference_range VARCHAR(255) DEFAULT NULL,
    unit VARCHAR(50) DEFAULT NULL,
    is_abnormal TINYINT(1) NOT NULL DEFAULT 0,
    narrative TEXT DEFAULT NULL,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'unverified',
    attachment_url VARCHAR(500) DEFAULT NULL,
    attachment_name VARCHAR(255) DEFAULT NULL,
    entered_at DATETIME DEFAULT NULL,
    verified_at DATETIME DEFAULT NULL,
    released_at DATETIME DEFAULT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    recorded_by BIGINT UNSIGNED DEFAULT NULL,
    entered_by BIGINT UNSIGNED DEFAULT NULL,
    verified_by BIGINT UNSIGNED DEFAULT NULL,
    released_by BIGINT UNSIGNED DEFAULT NULL,
    INDEX idx_invr_investigation (investigation_id),
    INDEX idx_investigation_result_verification (verification_status, released_at),
    FOREIGN KEY (investigation_id) REFERENCES investigations(id) ON DELETE RESTRICT,
    FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (entered_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (released_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- patient_record_access_grants
CREATE TABLE IF NOT EXISTS patient_record_access_grants (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, patient_id BIGINT UNSIGNED NOT NULL, doctor_profile_id BIGINT UNSIGNED NOT NULL, approved_request_id BIGINT UNSIGNED NULL, granted_by_patient_login_id BIGINT UNSIGNED NOT NULL, access_scope VARCHAR(32) NOT NULL DEFAULT 'all_clinical', visit_id BIGINT UNSIGNED NULL, starts_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, expires_at DATETIME NULL, revoked_at DATETIME NULL, revoked_by_patient_login_id BIGINT UNSIGNED NULL, revocation_reason TEXT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (id), KEY idx_record_access_grant_patient_doctor (patient_id,doctor_profile_id,expires_at,revoked_at), KEY idx_record_access_grant_doctor (doctor_profile_id,expires_at,revoked_at), KEY idx_record_access_grant_visit (visit_id), CONSTRAINT fk_record_access_grant_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_grant_doctor FOREIGN KEY (doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_grant_request FOREIGN KEY (approved_request_id) REFERENCES patient_record_access_requests(id) ON DELETE SET NULL, CONSTRAINT fk_record_access_grant_patient_login FOREIGN KEY (granted_by_patient_login_id) REFERENCES patient_login(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_grant_revoker FOREIGN KEY (revoked_by_patient_login_id) REFERENCES patient_login(id) ON DELETE SET NULL, CONSTRAINT fk_record_access_grant_visit FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE RESTRICT) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- prescription_medications
CREATE TABLE IF NOT EXISTS prescription_medications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    prescription_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    dose VARCHAR(100) DEFAULT NULL,
    frequency VARCHAR(100) DEFAULT NULL,
    duration VARCHAR(100) DEFAULT NULL,
    instructions TEXT DEFAULT NULL,
    generic_name VARCHAR(255) DEFAULT NULL,
    strength VARCHAR(100) DEFAULT NULL,
    dose_unit VARCHAR(50) DEFAULT NULL,
    quantity VARCHAR(100) DEFAULT NULL,
    refill_count INT UNSIGNED DEFAULT NULL,
    timing_instructions TEXT DEFAULT NULL,
    drug_name VARCHAR(255) DEFAULT NULL,
    is_controlled TINYINT(1) NOT NULL DEFAULT 0,
    dispensed_as VARCHAR(32) DEFAULT NULL,
    substituted_brand VARCHAR(255) DEFAULT NULL,
    titration_json TEXT DEFAULT NULL,
    prescription_type VARCHAR(32) DEFAULT NULL,
    drug_form VARCHAR(100) DEFAULT NULL,
    route VARCHAR(100) DEFAULT NULL,
    is_prn TINYINT(1) NOT NULL DEFAULT 0,
    prn_condition TEXT DEFAULT NULL,
    iv_im_dose_format VARCHAR(50) DEFAULT NULL,
    loading_dose VARCHAR(100) DEFAULT NULL,
    maintenance_dose VARCHAR(100) DEFAULT NULL,
    infusion_rate VARCHAR(50) DEFAULT NULL,
    infusion_unit VARCHAR(50) DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_rxm_prescription (prescription_id),
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- medication_administrations
CREATE TABLE IF NOT EXISTS medication_administrations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id BIGINT UNSIGNED NOT NULL,
    prescription_id BIGINT UNSIGNED NULL,
    prescription_medication_id BIGINT UNSIGNED NULL,
    admission_id BIGINT UNSIGNED NULL,
    visit_id BIGINT UNSIGNED NULL,
    administered_by BIGINT UNSIGNED NULL,
    administered_at DATETIME NULL,
    scheduled_at DATETIME NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'given',
    dose_given VARCHAR(255) NULL,
    route VARCHAR(50) NULL,
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_mar_patient (patient_id),
    KEY idx_mar_prescription (prescription_id),
    KEY idx_mar_medication (prescription_medication_id),
    KEY idx_mar_admission (admission_id),
    KEY idx_mar_status_time (status, administered_at),
    CONSTRAINT fk_mar_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    CONSTRAINT fk_mar_prescription FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE SET NULL,
    CONSTRAINT fk_mar_medication FOREIGN KEY (prescription_medication_id) REFERENCES prescription_medications(id) ON DELETE SET NULL,
    CONSTRAINT fk_mar_admission FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
    CONSTRAINT fk_mar_visit FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE SET NULL,
    CONSTRAINT fk_mar_user FOREIGN KEY (administered_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- patient_record_access_audit
CREATE TABLE IF NOT EXISTS patient_record_access_audit (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, patient_id BIGINT UNSIGNED NOT NULL, doctor_profile_id BIGINT UNSIGNED NULL, actor_user_id BIGINT UNSIGNED NULL, grant_id BIGINT UNSIGNED NULL, request_id BIGINT UNSIGNED NULL, action VARCHAR(48) NOT NULL, resource_type VARCHAR(48) NULL, resource_id BIGINT UNSIGNED NULL, outcome VARCHAR(24) NOT NULL, details_json JSON NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (id), KEY idx_record_access_audit_patient_time (patient_id,created_at), KEY idx_record_access_audit_doctor_time (doctor_profile_id,created_at), KEY idx_record_access_audit_grant (grant_id,created_at), CONSTRAINT fk_record_access_audit_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT, CONSTRAINT fk_record_access_audit_doctor FOREIGN KEY (doctor_profile_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL, CONSTRAINT fk_record_access_audit_user FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL, CONSTRAINT fk_record_access_audit_grant FOREIGN KEY (grant_id) REFERENCES patient_record_access_grants(id) ON DELETE SET NULL, CONSTRAINT fk_record_access_audit_request FOREIGN KEY (request_id) REFERENCES patient_record_access_requests(id) ON DELETE SET NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
