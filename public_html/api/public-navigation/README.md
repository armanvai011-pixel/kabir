# Public Navigation API

## Database migration

Import `migration.sql` with cPanel phpMyAdmin. To remove only this feature, import `rollback.sql`.
The migration is idempotent and also can be initialized by `POST /api/public-navigation/migrate.php` as an authenticated administrator.

## Public endpoints

- `GET /api/public-navigation/list.php` - published active public menu items
- `GET /api/public-navigation/settings.php` - public action labels, URLs, emergency phone and WhatsApp values

## Administrator endpoints

All write endpoints require an authenticated administrator with `manage_homepage_content` permission and CSRF validation.

- `GET /api/admin/public-navigation/list.php`
- `POST /api/admin/public-navigation/save.php`
- `POST /api/admin/public-navigation/reorder.php`
- `POST /api/admin/public-navigation/publish.php`
- `POST /api/admin/public-navigation/rollback.php`
- `POST /api/admin/public-navigation/delete.php`

Save writes draft values to the existing public-navigation tables only. Publish creates an immutable configuration version and atomically archives the previous published version. Rollback restores the selected configuration transactionally.

## Admin UI

Open `/Admin/PublicNavigation` while signed in with an authorized administrator or content administrator account.

The page is separate from `/Admin/Navigation`, which remains the internal RBAC sidebar editor.

## cPanel deployment

1. Upload the repository's `public_html/` directory.
2. Import `public_html/api/public-navigation/migration.sql`.
3. Confirm PHP session/cookie and CSRF configuration.
4. Use `/Admin/PublicNavigation` to configure and publish the menu.
