# Announcement source audit

## Actual implementation

- Frontend: `source_build/dr.armankabir-main/src/frontend/src/pages/admin/AnnouncementManagementPage.tsx`
- Homepage component: `source_build/dr.armankabir-main/src/frontend/src/components/HomepageAnnouncement.tsx`
- Frontend service: `source_build/dr.armankabir-main/src/frontend/src/services/announcements.ts`
- Route: `source_build/dr.armankabir-main/src/frontend/src/App.tsx`
- Shared frontend authorization: `source_build/dr.armankabir-main/src/frontend/src/lib/adminAccess.ts`
- Existing PHP table: `public_html/api/announcements/schema.sql`
- Existing PHP endpoints: `public_html/api/announcements/*.php`
- Existing database connection: `public_html/api/database.php`

## Database convention

The existing table uses `DATETIME` columns for `published_at`, `start_at`, `expires_at`, `created_at`, and `updated_at`. PHP and MySQL did not consistently set a timezone or UTC session. The corrected implementation stores new announcement schedule values as UTC `DATETIME`, while administrator input is parsed explicitly in `Asia/Dhaka` and converted to UTC. Administrator list values are converted back to `Asia/Dhaka`.

Existing stored values are preserved without automatic reinterpretation. Operators should verify existing scheduled/expired records after migration. PHP server timezone and browser timezone do not affect parsing or boundary comparisons.

## Findings corrected

1. The table and existing lifecycle columns are reused; no second announcement table was created.
2. Publication status, enabled state, archive state, start time, and expiry are combined into one backend effective status.
3. Public and admin APIs use the same UTC boundary convention.
4. Super Admin and Administrator roles are allowed; Content Admin and ordinary roles are denied on PHP management endpoints.
5. Public ordering is priority descending, display order ascending, ID ascending.
6. Dismissal keys now include announcement revision.
7. The homepage still uses one popup component and one bar/popup implementation.
8. Audit logging is transactional and uses existing `audit_logs` infrastructure.

## Existing assets

- One `homepage_announcements` table.
- Existing `every_visit`, `session`, `until_dismissed`, `until_expiration`, and `after_duration` modes.
- Existing bar and popup rendering in `HomepageAnnouncement.tsx`.
- Existing HTML sanitization, image upload validation, and existing central audit log.

## Remaining limitations

- Live cPanel behavior, MySQL session settings, and real cPanel timezone cannot be claimed without deployment verification.
- Existing `DATETIME` values are not automatically converted because their original timezone convention cannot be proven by source inspection alone.
- Browser storage can remain unavailable or be cleared by the visitor; dismissal behavior then degrades safely to visible announcement.
