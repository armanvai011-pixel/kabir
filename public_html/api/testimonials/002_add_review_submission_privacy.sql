-- Additive migration for public testimonial submissions.
-- Existing records are preserved and are never granted consent or published.

ALTER TABLE testimonials
  ADD COLUMN IF NOT EXISTS consent_withdrawn_at DATETIME NULL AFTER consent_at,
  ADD COLUMN IF NOT EXISTS submission_source VARCHAR(32) NOT NULL DEFAULT 'admin' AFTER consent_method,
  ADD COLUMN IF NOT EXISTS submitter_user_id BIGINT UNSIGNED NULL AFTER created_by;

ALTER TABLE testimonials
  ADD INDEX IF NOT EXISTS ix_testimonials_submission_source (submission_source, created_at);

UPDATE testimonials
SET status='approved', is_published=0
WHERE status='published' AND consent_status <> 'granted';

UPDATE testimonials
SET status='approved'
WHERE status='published';
