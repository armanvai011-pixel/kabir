<?php

function isAnnouncementAdministrator(array $user): bool {
    $sessionType = (string) ($user['session_type'] ?? '');
    $role = (string) ($user['role'] ?? '');
    if ($sessionType === 'user') {
        return in_array($role, ['super_admin', 'admin', 'administrator', 'system_admin'], true);
    }
    if ($sessionType === 'admin_content') {
        return in_array($role, ['super_admin', 'admin', 'administrator', 'system_admin'], true);
    }
    return false;
}
