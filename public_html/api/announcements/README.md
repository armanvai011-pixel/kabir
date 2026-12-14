# Announcement Bar deployment

The site already uses `homepage_announcements`; do not create a second announcements table.

## Fresh cPanel installation

1. Back up the database and import `database/initial_schema.sql` using cPanel's phpMyAdmin. This creates the announcements table, lifecycle fields, permission, and Administrator role grants.
2. Deploy the PHP files from `public_html/api/announcements/` and the built frontend. Keep credentials and database configuration in the existing protected server configuration.
3. Sign in as Super Admin or an authorized Administrator (`admin`, `administrator`, or `system_admin`) and verify that **Announcement Bar** appears. Content Admin and ordinary accounts are denied.
4. Create a draft, preview it, publish it, and verify it on the public homepage. Test a future start time and an expiry time before announcing production readiness.

## Existing cPanel installation

1. Take a database backup.
2. In phpMyAdmin, select the application's database and import `002_announcement_lifecycle.sql` once. It adds the lifecycle columns and index in place, retains announcement rows, backfills existing published items, and updates the central permission grants.
3. Deploy the updated PHP API and frontend files.
4. Alternatively, an authenticated Administrator can run the existing `POST /api/announcements/migrate.php` endpoint with the application's CSRF token. The endpoint is not public and is idempotent.
5. Verify the public feed and the Administrator-only management page. Requests from Content Admin and non-administrator roles to management endpoints must return HTTP 403.

Scheduling is evaluated by the API using `start_at` and `expires_at`; no cron job is required. Public browsers store dismissal preferences only—the API remains the source of announcement content.

## Timezone and rollback

Administrator values use `Asia/Dhaka` and are converted to UTC before storage in `DATETIME` columns. Public/admin eligibility compares UTC values from PHP with MySQL session timezone set to UTC. Existing rows are not automatically reinterpreted. Import `003_announcement_timezone_revision.sql` once for revision tracking; use `003_announcement_timezone_revision.rollback.sql` to remove the revision column. Keep the database backup, because rollback cannot restore deleted or changed records.
