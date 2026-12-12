<?php

const SUPER_ADMIN_REQUIRED_PERMISSIONS = [
    'view_admins',
    'create_admin',
    'edit_admin',
    'manage_users',
    'manage_roles',
    'manage_permissions',
    'manage_settings',
    'manage_navigation',
    'view_audit_logs',
    'manage_audit',
    'manage_sessions',
    'manage_patient_accounts',
    'view_staff',
    'create_staff',
    'edit_staff',
    'deactivate_staff',
];

/**
 * Provision the first Super Admin from protected server configuration.
 * Existing Super Admin credentials are never changed by a repeated run.
 */
function provisionInitialSuperAdmin(PDO $db, string $configuredUsername, string $password): array
{
    $username = trim($configuredUsername);
    if ($username === '') {
        throw new RuntimeException('SUPER_ADMIN_USERNAME must be configured.');
    }
    $passwordError = validatePasswordStrength($password);
    if ($passwordError !== null) {
        throw new RuntimeException('SUPER_ADMIN_PASSWORD must be configured as a non-empty password.');
    }

    $db->beginTransaction();
    try {
        $roleQuery = $db->prepare('SELECT id FROM admin_roles WHERE slug = :slug AND is_active = 1 LIMIT 1');
        $roleQuery->execute([':slug' => 'super_admin']);
        $roleId = (int) $roleQuery->fetchColumn();
        if ($roleId < 1) {
            throw new RuntimeException('The central SQL installation is missing the active super_admin role.');
        }

        $permissionPlaceholders = [];
        $permissionParams = [':role_id' => $roleId];
        foreach (SUPER_ADMIN_REQUIRED_PERMISSIONS as $index => $permission) {
            $placeholder = ':permission_' . $index;
            $permissionPlaceholders[] = $placeholder;
            $permissionParams[$placeholder] = $permission;
        }
        $permissionQuery = $db->prepare(
            'SELECT COUNT(DISTINCT p.key_name)
             FROM admin_role_permissions rp
             JOIN admin_permissions p ON p.id = rp.permission_id AND p.is_active = 1
             WHERE rp.role_id = :role_id AND p.key_name IN (' . implode(',', $permissionPlaceholders) . ')'
        );
        $permissionQuery->execute($permissionParams);
        if ((int) $permissionQuery->fetchColumn() !== count(SUPER_ADMIN_REQUIRED_PERMISSIONS)) {
            throw new RuntimeException('The central SQL installation is missing required Super Admin permissions.');
        }

        $db->prepare('INSERT IGNORE INTO super_admin_bootstrap_lock (id, account_id) VALUES (1, NULL)')
            ->execute();
        $lockQuery = $db->query(
            'SELECT account_id FROM super_admin_bootstrap_lock WHERE id = 1 FOR UPDATE'
        );
        $lockedAccountId = (int) $lockQuery->fetchColumn();

        $superAdminQuery = $db->prepare(
            'SELECT a.id, a.username, a.password_hash, a.is_active, a.approval_status
             FROM admin_account_roles ar
             JOIN admin_accounts a ON a.id = ar.account_id
             WHERE ar.account_type = :account_type AND ar.role_id = :role_id
             ORDER BY a.id
             LIMIT 1'
        );
        $superAdminQuery->execute([
            ':account_type' => 'admin_account',
            ':role_id' => $roleId,
        ]);
        $existing = $superAdminQuery->fetch(PDO::FETCH_ASSOC);

        if ($lockedAccountId > 0) {
            if (!$existing || (int) $existing['id'] !== $lockedAccountId) {
                throw new RuntimeException('The stored Super Admin installation marker does not match an account with the super_admin role.');
            }
            if ($existing['username'] !== $username) {
                throw new RuntimeException('The installed Super Admin username does not match SUPER_ADMIN_USERNAME; refusing to create or alter another account.');
            }
            if (!(bool) $existing['is_active'] || $existing['approval_status'] !== 'approved') {
                throw new RuntimeException('The installed Super Admin account is not approved and active; restore it through an authorized recovery process.');
            }
            $hashInfo = password_get_info((string) $existing['password_hash']);
            if (!isset($hashInfo['algo']) || $hashInfo['algo'] === 0 || $hashInfo['algo'] === null) {
                throw new RuntimeException('The installed Super Admin account has no valid password hash.');
            }
            $db->commit();
            error_log('[install:super_admin] Existing Super Admin verified; account_id=' . (int) $existing['id']);
            return ['created' => false, 'account_id' => (int) $existing['id'], 'username' => $existing['username']];
        }

        if ($existing) {
            if (!(bool) $existing['is_active'] || $existing['approval_status'] !== 'approved') {
                throw new RuntimeException('An existing Super Admin account is not approved and active; refusing to overwrite its status.');
            }
            $configuredAccount = $db->prepare(
                'SELECT id FROM admin_accounts WHERE id = :id AND username = :username LIMIT 1'
            );
            $configuredAccount->execute([
                ':id' => (int) $existing['id'],
                ':username' => $username,
            ]);
            if (!$configuredAccount->fetchColumn()
                || !password_verify($password, (string) $existing['password_hash'])) {
                throw new RuntimeException('An existing Super Admin account does not match the configured initial credentials; refusing to mark installation complete.');
            }
            $db->prepare(
                'UPDATE super_admin_bootstrap_lock SET account_id = :account_id WHERE id = 1'
            )->execute([':account_id' => (int) $existing['id']]);
            $db->commit();
            error_log('[install:super_admin] Existing Super Admin verified; account_id=' . (int) $existing['id']);
            return ['created' => false, 'account_id' => (int) $existing['id'], 'username' => $existing['username']];
        }

        $usernameQuery = $db->prepare('SELECT id FROM admin_accounts WHERE username = :username LIMIT 1');
        $usernameQuery->execute([':username' => $username]);
        if ($usernameQuery->fetchColumn()) {
            throw new RuntimeException('The configured Super Admin username belongs to an account without the super_admin role; refusing to change that account.');
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        if (!is_string($passwordHash) || $passwordHash === '') {
            throw new RuntimeException('PHP could not generate a password hash for the Super Admin account.');
        }

        $insertAccount = $db->prepare(
            'INSERT INTO admin_accounts
             (username, password_hash, display_name, is_active, approval_status, approved_at)
             VALUES (:username, :password_hash, :display_name, 1, \'approved\', NOW())'
        );
        $insertAccount->execute([
            ':username' => $username,
            ':password_hash' => $passwordHash,
            ':display_name' => 'Super Administrator',
        ]);
        $accountId = (int) $db->lastInsertId();
        if ($accountId < 1) {
            throw new RuntimeException('MySQL did not return the new Super Admin account ID.');
        }

        $assignRole = $db->prepare(
            'INSERT INTO admin_account_roles (account_type, account_id, role_id)
             VALUES (\'admin_account\', :account_id, :role_id)'
        );
        $assignRole->execute([':account_id' => $accountId, ':role_id' => $roleId]);

        $db->prepare('UPDATE super_admin_bootstrap_lock SET account_id = :account_id WHERE id = 1')
            ->execute([':account_id' => $accountId]);

        $verify = $db->prepare(
            'SELECT a.id, a.username, a.password_hash, a.is_active, a.approval_status, r.slug
             FROM admin_accounts a
             JOIN admin_account_roles ar
               ON ar.account_type = \'admin_account\' AND ar.account_id = a.id
             JOIN admin_roles r ON r.id = ar.role_id
             WHERE a.id = :account_id AND r.slug = \'super_admin\'
             LIMIT 1'
        );
        $verify->execute([':account_id' => $accountId]);
        $created = $verify->fetch(PDO::FETCH_ASSOC);
        if (!$created
            || $created['username'] !== $username
            || !(bool) $created['is_active']
            || $created['approval_status'] !== 'approved'
            || !password_verify($password, (string) $created['password_hash'])) {
            throw new RuntimeException('Super Admin account verification failed after insertion.');
        }

        $db->commit();
        error_log('[install:super_admin] Super Admin created and verified; account_id=' . $accountId);
        return ['created' => true, 'account_id' => $accountId, 'username' => $username];
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        error_log('[install:super_admin] Bootstrap failed: ' . $e->getMessage());
        throw $e;
    }
}
