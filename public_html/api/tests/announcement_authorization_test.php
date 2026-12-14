<?php
require_once __DIR__ . '/../announcements/authorization.php';

function assertAnnouncementAccess(bool $expected, array $account, string $label): void {
    if (isAnnouncementAdministrator($account) !== $expected) {
        fwrite(STDERR, "FAIL: {$label}\n");
        exit(1);
    }
}

assertAnnouncementAccess(true, ['session_type' => 'user', 'role' => 'admin'], 'Administrator user is allowed');
assertAnnouncementAccess(true, ['session_type' => 'admin_content', 'role' => 'system_admin'], 'System Administrator account is allowed');
assertAnnouncementAccess(true, ['session_type' => 'admin_content', 'role' => 'super_admin'], 'Super Admin is allowed');
assertAnnouncementAccess(false, ['session_type' => 'admin_content', 'role' => 'content_admin'], 'Content Admin is denied');
assertAnnouncementAccess(false, ['session_type' => 'user', 'role' => 'doctor'], 'Clinical account is denied');
assertAnnouncementAccess(false, ['session_type' => 'user', 'role' => 'patient'], 'Patient account is denied');
assertAnnouncementAccess(false, ['session_type' => 'admin_content', 'role' => 'finance_admin'], 'Other admin roles are denied');

echo "Announcement authorization checks passed.\n";
