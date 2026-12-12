<?php
/** Replace an account password and revoke its existing sessions. */
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/middleware.php';
require_once __DIR__ . '/password_recovery.php';

handleCors();
requireMethod('POST');
requireCsrfToken();
checkRateLimit('password_reset_ip_' . (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 10, 900);

$input = getJsonInput();
$token = $input['token'] ?? null;
$password = $input['password'] ?? null;
$confirmation = $input['confirm_password'] ?? null;
if (!is_string($token) || !isValidPasswordRecoveryToken($token)) {
    errorResponse(PASSWORD_RECOVERY_INVALID_TOKEN_MESSAGE, 400);
}
if (!is_string($password) || !is_string($confirmation)) {
    errorResponse('Enter and confirm your new password.', 422);
}
if (!hash_equals($password, $confirmation)) {
    errorResponse('Passwords do not match.', 422);
}
$passwordError = validatePasswordStrength($password);
if ($passwordError !== null) {
    errorResponse($passwordError, 422);
}

$db = null;
try {
    $db = Database::getInstance();
    $db->beginTransaction();

    $resetQuery = $db->prepare(
        'SELECT id, account_type, account_id, email_hash
         FROM password_reset_tokens
         WHERE token_hash = :token_hash AND used_at IS NULL AND expires_at > NOW()
         LIMIT 1
         FOR UPDATE'
    );
    $resetQuery->execute([':token_hash' => hash('sha256', strtolower($token))]);
    $reset = $resetQuery->fetch();
    if (!$reset) {
        $db->rollBack();
        errorResponse(PASSWORD_RECOVERY_INVALID_TOKEN_MESSAGE, 400);
    }

    $accountType = (string) $reset['account_type'];
    $accountId = (int) $reset['account_id'];
    $patientId = null;
    if ($accountType === 'user') {
        $accountQuery = $db->prepare(
            'SELECT id, email, role FROM users WHERE id = :id LIMIT 1 FOR UPDATE'
        );
        $accountQuery->execute([':id' => $accountId]);
        $account = $accountQuery->fetch();
    } elseif ($accountType === 'patient') {
        $accountQuery = $db->prepare(
            'SELECT pl.id, pl.patient_id, p.email
             FROM patient_login pl
             JOIN patients p ON p.id = pl.patient_id
             WHERE pl.id = :id
             LIMIT 1
             FOR UPDATE'
        );
        $accountQuery->execute([':id' => $accountId]);
        $account = $accountQuery->fetch();
        $patientId = $account ? (int) $account['patient_id'] : null;
    } elseif ($accountType === 'admin') {
        $accountQuery = $db->prepare(
            'SELECT id, COALESCE(NULLIF(email, ""), username) AS email
             FROM admin_accounts
             WHERE id = :id
             LIMIT 1
             FOR UPDATE'
        );
        $accountQuery->execute([':id' => $accountId]);
        $account = $accountQuery->fetch();
    } else {
        $account = false;
    }

    if (!$account || !filter_var($account['email'], FILTER_VALIDATE_EMAIL)
        || !hash_equals(
            (string) $reset['email_hash'],
            hash('sha256', strtolower(trim((string) $account['email'])))
        )) {
        $db->rollBack();
        errorResponse(PASSWORD_RECOVERY_INVALID_TOKEN_MESSAGE, 400);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    if ($passwordHash === false) {
        throw new RuntimeException('Password hashing failed.');
    }

    if ($accountType === 'user') {
        $update = $db->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
        $update->execute([':hash' => $passwordHash, ':id' => $accountId]);
        $db->prepare('DELETE FROM user_sessions WHERE user_id = :id')
            ->execute([':id' => $accountId]);
        $db->prepare('UPDATE auth_sessions SET revoked_at = NOW()
                      WHERE account_type = \'user\' AND account_id = :id AND revoked_at IS NULL')
            ->execute([':id' => $accountId]);

        if (($account['role'] ?? '') === 'admin') {
            $linkedAdminQuery = $db->prepare(
                'SELECT id FROM admin_accounts WHERE username = :email LIMIT 1 FOR UPDATE'
            );
            $linkedAdminQuery->execute([':email' => $account['email']]);
            $linkedAdminId = $linkedAdminQuery->fetchColumn();
            if ($linkedAdminId) {
                $db->prepare('UPDATE admin_accounts SET password_hash = :hash WHERE id = :id')
                    ->execute([':hash' => $passwordHash, ':id' => $linkedAdminId]);
                $db->prepare('DELETE FROM admin_sessions WHERE admin_id = :id')
                    ->execute([':id' => $linkedAdminId]);
                $db->prepare('UPDATE auth_sessions SET revoked_at = NOW()
                              WHERE account_type = \'admin_content\' AND account_id = :id AND revoked_at IS NULL')
                    ->execute([':id' => $linkedAdminId]);
            }
        }
    } elseif ($accountType === 'patient') {
        $update = $db->prepare('UPDATE patient_login SET password_hash = :hash WHERE id = :id');
        $update->execute([':hash' => $passwordHash, ':id' => $accountId]);
        $db->prepare('DELETE FROM patient_sessions WHERE patient_login_id = :id')
            ->execute([':id' => $accountId]);
        $db->prepare('UPDATE auth_sessions SET revoked_at = NOW()
                      WHERE account_type = \'patient\' AND account_id = :id AND revoked_at IS NULL')
            ->execute([':id' => $accountId]);
    } else {
        $update = $db->prepare('UPDATE admin_accounts SET password_hash = :hash WHERE id = :id');
        $update->execute([':hash' => $passwordHash, ':id' => $accountId]);
        $db->prepare('DELETE FROM admin_sessions WHERE admin_id = :id')
            ->execute([':id' => $accountId]);
        $db->prepare('UPDATE auth_sessions SET revoked_at = NOW()
                      WHERE account_type = \'admin_content\' AND account_id = :id AND revoked_at IS NULL')
            ->execute([':id' => $accountId]);
    }

    $invalidate = $db->prepare(
        'UPDATE password_reset_tokens SET used_at = NOW()
         WHERE account_type = :account_type AND account_id = :account_id AND used_at IS NULL'
    );
    $invalidate->execute([
        ':account_type' => $accountType,
        ':account_id' => $accountId,
    ]);

    $db->commit();

    if (isset($_COOKIE['session_token'])) {
        setcookie('session_token', '', [
            'expires' => 1,
            'path' => '/',
            'domain' => '',
            'secure' => isSecureCookieRequest(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        unset($_COOKIE['session_token']);
    }

    if ($accountType === 'patient') {
        logAudit(null, $patientId, 'password_reset', 'patient', $patientId);
    } else {
        logAudit($accountId, null, 'password_reset', 'user', $accountId);
    }

    $mailConfig = passwordRecoveryMailConfig();
    if ($mailConfig !== null) {
        sendPasswordRecoveryMessage(
            $mailConfig,
            (string) $account['email'],
            $mailConfig['app_name'] . ' password changed',
            passwordChangedMailBody($mailConfig)
        );
    }

    successResponse(null, 'Your password has been changed. Please sign in with your new password.');
} catch (Throwable $error) {
    if ($db instanceof PDO && $db->inTransaction()) {
        $db->rollBack();
    }
    authError('password_recovery.reset', 'Could not complete password reset.', [
        'request_id' => getRequestId(),
    ]);
    errorResponse('Password reset could not be completed. Please try again later.', 500);
}
