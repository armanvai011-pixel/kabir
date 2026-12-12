# Initial Super Admin provisioning

The initial account is created by PHP after the central schema and role seeds
have been imported. SQL contains no account password or password hash.

## Protected server configuration

Set these values in cPanel's server environment configuration, or in the
external `.env` file one directory above `public_html` (the location read by
`public_html/config.php`):

```ini
SUPER_ADMIN_USERNAME=arman@gmail.com
SUPER_ADMIN_PASSWORD=<installer-chosen-password>
SUPER_ADMIN_BOOTSTRAP_TOKEN=<temporary-random-install-token>
```

Enter the project owner's password directly in cPanel's protected environment
configuration; do not send it in chat or commit it. Set a non-empty password.
Do not put these
values in the repository, `public_html/env.json`, frontend variables, or SQL.
Keep the `.env` file readable only by the application account.

## cPanel installation sequence

1. Create the database and application database user in cPanel.
2. Review and import the application's validated central schema. The
   administrator tables and role/permission seeds are in
   `database/initial_schema.sql`; for an existing database, apply
   `public_html/api/auth/004_super_admin_bootstrap.sql` after the prerequisite
   central RBAC tables exist.
3. Configure the database settings, `JWT_SECRET`, and the three
   `SUPER_ADMIN_*` values above on the server.
4. Open `/setup.php` over HTTPS, enter only the temporary installation token,
   and submit. The installer will stop without changes if an existing locked
   Super Admin has a different configured username.
   The PHP process reads the configured username and password server-side,
   hashes the password with `password_hash()`, inserts the account and role in
   a transaction, and verifies the inserted hash, active state, approval
   status, role, and required Super Admin permissions before committing.
5. Continue to `/login?portal=admin` and sign in using the configured initial
   username and password. The login API verifies the hash with
   `password_verify()` and returns the role from the central role assignment.
6. After verification, remove `SUPER_ADMIN_BOOTSTRAP_TOKEN` from server
   configuration. In cPanel File Manager, then remove `public_html/setup.php`
   (or deny public access to it); keep the API endpoint protected and confirm
   it returns 403 without the token. Keep the Super Admin username/password
   protected; update the password through the authenticated password-change
   workflow if needed.

The setup step is idempotent. Once the singleton installation marker has an
account ID, reruns verify that account and its role/status without changing its
password. A missing schema/role/permission, username collision, inactive
account, or failed verification stops installation and is logged without
recording credentials.

## Current schema validation limitation

The repository's `database/INITIAL_SCHEMA_VALIDATION_REPORT.md` records that
the full application schema has not been imported into a disposable
MariaDB/MySQL instance. Its related reports also identify unresolved core
schema compatibility concerns. Therefore this provisioning flow cannot certify
that a complete fresh Hospital Management System deployment is ready until the
full central schema has been independently validated for the target database.
