CREATE TABLE IF NOT EXISTS public_navigation_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  menu_key VARCHAR(100) NOT NULL,
  label_en VARCHAR(150) NOT NULL,
  label_bn VARCHAR(150) NOT NULL,
  destination_type VARCHAR(20) NOT NULL,
  destination_value VARCHAR(1000) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  show_desktop TINYINT(1) NOT NULL DEFAULT 1,
  show_mobile TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_navigation_menu_key (menu_key),
  KEY ix_public_navigation_published (is_active, display_order),
  CONSTRAINT chk_public_navigation_destination_type CHECK (destination_type IN ('section','internal','external'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_navigation_settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL,
  setting_value TEXT NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_navigation_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_navigation_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  version_number INT UNSIGNED NOT NULL,
  configuration_json LONGTEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  created_by BIGINT UNSIGNED NULL,
  published_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_navigation_version (version_number),
  KEY ix_public_navigation_version_status (status, published_at),
  CONSTRAINT chk_public_navigation_version_status CHECK (status IN ('draft','published','archived'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_navigation_audit (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  admin_id BIGINT UNSIGNED NULL,
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id BIGINT UNSIGNED NULL,
  old_value LONGTEXT NULL,
  new_value LONGTEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_public_navigation_audit_created (created_at),
  KEY ix_public_navigation_audit_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_navigation_draft_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  menu_key VARCHAR(100) NOT NULL,
  label_en VARCHAR(150) NOT NULL,
  label_bn VARCHAR(150) NOT NULL,
  destination_type VARCHAR(20) NOT NULL,
  destination_value VARCHAR(1000) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  show_desktop TINYINT(1) NOT NULL DEFAULT 1,
  show_mobile TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_navigation_draft_menu_key (menu_key),
  KEY ix_public_navigation_draft_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_navigation_draft_settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL,
  setting_value TEXT NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_public_navigation_draft_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS public_navigation_state (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  draft_revision INT UNSIGNED NOT NULL DEFAULT 0,
  published_version_id BIGINT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_public_navigation_single_state CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO public_navigation_state (id,draft_revision,published_version_id)
VALUES (1,0,NULL);

INSERT IGNORE INTO public_navigation_draft_items
  (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile)
SELECT menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile
FROM public_navigation_items
WHERE NOT EXISTS (SELECT 1 FROM public_navigation_draft_items);

INSERT IGNORE INTO public_navigation_draft_settings (setting_key,setting_value)
SELECT setting_key,setting_value
FROM public_navigation_settings
WHERE NOT EXISTS (SELECT 1 FROM public_navigation_draft_settings);

INSERT IGNORE INTO public_navigation_items
  (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile)
VALUES
  ('home','Home','হোম','section','top',1,1,1,1),
  ('about_clinic','About the Clinic','ক্লিনিক সম্পর্কে','internal','/clinic',2,1,1,1),
  ('our_doctors','Our Doctors','আমাদের ডাক্তারবৃন্দ','section','doctors-section',3,1,1,1),
  ('chambers','Chambers','চেম্বার','section','chamber',4,1,1,1),
  ('appointments','Appointments','অ্যাপয়েন্টমেন্ট','section','appointments',5,1,1,1),
  ('patient_education','Patient Education','রোগী শিক্ষা','section','patient-education',6,1,1,1),
  ('classroom','Classroom','ক্লাসরুম','section','classroom',7,1,1,1),
  ('contact_emergency','Contact / Emergency','যোগাযোগ / জরুরি','section','contact-emergency',8,1,1,1);

INSERT IGNORE INTO public_navigation_settings (setting_key,setting_value) VALUES
 ('appointment_enabled','1'),('appointment_label_en','Book Appointment'),('appointment_label_bn','অ্যাপয়েন্টমেন্ট নিন'),('appointment_url','#appointments'),
 ('emergency_enabled','1'),('emergency_label_en','Emergency'),('emergency_label_bn','জরুরি'),('emergency_phone',''),('emergency_whatsapp',''),
 ('staff_login_enabled','1'),('staff_login_label_en','Staff Login'),('staff_login_label_bn','স্টাফ লগইন'),('staff_login_url','/login'),
 ('admin_login_enabled','0'),('admin_login_label_en','Admin Login'),('admin_login_label_bn','অ্যাডমিন লগইন'),('admin_login_url','/login?portal=admin');
