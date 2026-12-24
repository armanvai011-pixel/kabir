-- Doctor-owned classrooms and two-state student enrollment.
-- Additive, rerunnable migration. Run manually by an administrator.

ALTER TABLE classroom_courses
  ADD COLUMN IF NOT EXISTS doctor_profile_id BIGINT UNSIGNED NULL AFTER instructor_id,
  ADD COLUMN IF NOT EXISTS ownership_status VARCHAR(20) NOT NULL DEFAULT 'unassigned' AFTER doctor_profile_id;

ALTER TABLE classroom_announcements
  ADD COLUMN IF NOT EXISTS doctor_profile_id BIGINT UNSIGNED NULL AFTER course_id,
  ADD COLUMN IF NOT EXISTS publish_at DATETIME NULL AFTER is_active,
  ADD COLUMN IF NOT EXISTS publish_status VARCHAR(20) NOT NULL DEFAULT 'draft' AFTER publish_at;

ALTER TABLE classroom_exam_schedules
  ADD COLUMN IF NOT EXISTS doctor_profile_id BIGINT UNSIGNED NULL AFTER id,
  ADD COLUMN IF NOT EXISTS publish_status VARCHAR(20) NOT NULL DEFAULT 'draft' AFTER is_public;

ALTER TABLE classroom_class_schedules
  ADD COLUMN IF NOT EXISTS doctor_profile_id BIGINT UNSIGNED NULL AFTER id,
  ADD COLUMN IF NOT EXISTS publish_status VARCHAR(20) NOT NULL DEFAULT 'draft' AFTER is_public;

ALTER TABLE classroom_resources
  ADD COLUMN IF NOT EXISTS doctor_profile_id BIGINT UNSIGNED NULL AFTER course_id,
  ADD COLUMN IF NOT EXISTS is_private TINYINT(1) NOT NULL DEFAULT 1 AFTER is_published;

ALTER TABLE classroom_students
  ADD COLUMN IF NOT EXISTS requested_doctor_profile_id BIGINT UNSIGNED NULL AFTER student_id,
  ADD COLUMN IF NOT EXISTS account_approved_by BIGINT UNSIGNED NULL AFTER status,
  ADD COLUMN IF NOT EXISTS account_approved_at DATETIME NULL AFTER account_approved_by,
  ADD COLUMN IF NOT EXISTS account_rejection_reason TEXT NULL AFTER account_approved_at,
  ADD COLUMN IF NOT EXISTS account_suspension_reason TEXT NULL AFTER account_rejection_reason;

CREATE TABLE IF NOT EXISTS classroom_enrollment_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id BIGINT UNSIGNED NOT NULL,
  doctor_profile_id BIGINT UNSIGNED NOT NULL,
  status ENUM('pending','approved','rejected','revoked','suspended') NOT NULL DEFAULT 'pending',
  requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  decided_by_user_id BIGINT UNSIGNED NULL,
  decided_at DATETIME NULL,
  decision_reason TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_classroom_enrollment_student_doctor (student_id, doctor_profile_id),
  KEY ix_classroom_enrollment_doctor_status (doctor_profile_id, status, is_active),
  KEY ix_classroom_enrollment_student_status (student_id, status, is_active),
  CONSTRAINT fk_cer_student FOREIGN KEY (student_id)
    REFERENCES classroom_students(id) ON DELETE CASCADE,
  CONSTRAINT fk_cer_doctor FOREIGN KEY (doctor_profile_id)
    REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_cer_decider FOREIGN KEY (decided_by_user_id)
    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS classroom_access_audit (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_user_id BIGINT UNSIGNED NULL,
  doctor_profile_id BIGINT UNSIGNED NULL,
  student_id BIGINT UNSIGNED NULL,
  action VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id BIGINT UNSIGNED NULL,
  reason TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_classroom_access_audit_actor (actor_user_id, created_at),
  KEY ix_classroom_access_audit_doctor (doctor_profile_id, created_at),
  KEY ix_classroom_access_audit_student (student_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX IF NOT EXISTS ix_classroom_courses_doctor ON classroom_courses (doctor_profile_id);
CREATE INDEX IF NOT EXISTS ix_classroom_announcements_doctor ON classroom_announcements (doctor_profile_id);
CREATE INDEX IF NOT EXISTS ix_classroom_exam_doctor ON classroom_exam_schedules (doctor_profile_id);
CREATE INDEX IF NOT EXISTS ix_classroom_schedule_doctor ON classroom_class_schedules (doctor_profile_id);
CREATE INDEX IF NOT EXISTS ix_classroom_resources_doctor ON classroom_resources (doctor_profile_id);
CREATE INDEX IF NOT EXISTS ix_classroom_students_requested_doctor ON classroom_students (requested_doctor_profile_id);
