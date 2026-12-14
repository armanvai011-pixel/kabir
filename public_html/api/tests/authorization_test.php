<?php

$tree = $argv[1] ?? 'main';
$mode = $argv[2] ?? 'suite';

if (!in_array($tree, ['main', 'nested'], true)) {
    fwrite(STDERR, "Invalid API tree.\n");
    exit(1);
}

$mainPolicy = dirname(__DIR__) . '/auth/policy.php';
$nestedMiddleware = dirname(__DIR__, 2) . '/public_html/api/auth/middleware.php';
if (!is_file($mainPolicy)) {
    fwrite(STDERR, "Authorization policy not found.\n");
    exit(1);
}
if ($tree === 'nested' && !is_file($nestedMiddleware)) {
    fwrite(STDERR, "Nested middleware not found.\n");
    exit(1);
}

if (!function_exists('errorResponse')) {
    function errorResponse(string $message, int $statusCode = 400, mixed $errors = null): void {
        http_response_code($statusCode);
        fwrite(STDOUT, json_encode([
            'success' => false,
            'message' => $message,
            'errors' => $errors,
        ]));
        exit(0);
    }
}

if (!function_exists('hasPermission')) {
    function hasPermission(array $user, string $permission): bool {
        if (!isSessionRoleConsistent($user)) {
            return false;
        }

        $permissions = [
            'admin' => [
                'manage_users', 'manage_settings', 'view_all_patients',
                'view_all_finances', 'manage_beds', 'view_audit_logs',
                'export_data', 'delete_data', 'manage_patient_accounts',
                'manage_patient_records', 'manage_homepage_content',
                'manage_hero_section',
            ],
            'admin_content' => ['manage_homepage_content'],
            'medical_officer' => [
                'view_assigned_patients', 'view_all_patients',
                'manage_patient_records', 'create_visit', 'edit_visit',
                'record_vitals', 'order_investigations', 'view_results',
            ],
        ];

        return in_array($permission, $permissions[$user['role']] ?? [], true);
    }
}

require_once $mainPolicy;

if ($mode === 'content-admin-denied-child') {
    register_shutdown_function(static function (): void {
        echo "\nHTTP_STATUS=" . http_response_code();
    });
    $_SERVER['REQUEST_METHOD'] = 'GET';
    $_SERVER['SCRIPT_NAME'] = '/api/staff/list.php';
    authorizeApiEndpoint([
        'id' => 7,
        'role' => 'admin_content',
        'session_type' => 'admin_content',
    ]);
    fwrite(STDERR, "Content Admin unexpectedly authorized.\n");
    exit(2);
}

function check(bool $condition, string $message): void {
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

function runScenario(string $tree, string $scenario): string {
    $pipes = [];
    $process = proc_open(
        [PHP_BINARY, __FILE__, $tree, $scenario],
        [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ],
        $pipes
    );
    if (!is_resource($process)) {
        throw new RuntimeException('Could not launch authorization scenario.');
    }
    fclose($pipes[0]);
    $stdout = stream_get_contents($pipes[1]);
    $stderr = stream_get_contents($pipes[2]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    $exitCode = proc_close($process);
    check($exitCode === 0, "Scenario {$scenario} failed: {$stderr}{$stdout}");
    return $stdout;
}

$contentAdmin = ['id' => 7, 'role' => 'admin_content', 'session_type' => 'admin_content'];
$superAdmin = ['id' => 1, 'role' => 'super_admin', 'session_type' => 'admin_content'];
$systemAdmin = ['id' => 1, 'role' => 'admin', 'session_type' => 'user'];
$rbacAdmin = ['id' => 3, 'role' => 'admin', 'session_type' => 'admin_content', 'rbac_account_type' => 'admin_account'];
$clinicalUser = ['id' => 2, 'role' => 'medical_officer', 'session_type' => 'user'];

check(isSessionRoleConsistent($contentAdmin), 'Content Admin session identity is accepted.');
check(isSessionRoleConsistent($superAdmin), 'Super Admin role is accepted on an administrator session.');
check(isSessionRoleConsistent($systemAdmin), 'Full System Admin session identity is accepted.');
check(isSessionRoleConsistent($rbacAdmin), 'RBAC administrator role is accepted only with its server-assigned account type.');
check(!isSessionRoleConsistent(['role' => 'admin_content', 'session_type' => 'user']), 'Content Admin cannot impersonate a system user.');
check(!isSessionRoleConsistent(['role' => 'admin', 'session_type' => 'admin_content']), 'System Admin cannot use a Content Admin session.');
check(hasPermission($contentAdmin, 'manage_homepage_content'), 'Content Admin retains approved website content permission.');
check(!hasPermission($contentAdmin, 'manage_hero_section'), 'Content Admin cannot manage the Hero section.');
check(!hasPermission($contentAdmin, 'manage_settings'), 'Content Admin cannot manage system settings.');
check(!hasPermission($contentAdmin, 'view_all_patients'), 'Content Admin cannot view patient records.');
check(hasPermission($systemAdmin, 'manage_settings'), 'Full System Admin retains system settings permission.');
check(hasPermission($systemAdmin, 'manage_hero_section'), 'Full System Admin can manage the Hero section.');
check(hasPermission($clinicalUser, 'view_assigned_patients'), 'Clinical role retains assigned-patient access.');
check(!hasPermission($clinicalUser, 'manage_users'), 'Clinical role is not granted staff administration.');

$_SERVER['SCRIPT_NAME'] = '/api/frontpage/save.php';
authorizeApiEndpoint($contentAdmin);
check(currentApiEndpoint() === 'frontpage/save.php', 'Endpoint path is resolved for policy checks.');

$_SERVER['SCRIPT_NAME'] = '/api/content/about-admin.php';
authorizeApiEndpoint($contentAdmin);
check(currentApiEndpoint() === 'content/about-admin.php', 'Content Admin can access About management.');

$_SERVER['SCRIPT_NAME'] = '/api/content/clinic-page-admin.php';
authorizeApiEndpoint($contentAdmin);
check(currentApiEndpoint() === 'content/clinic-page-admin.php', 'Content Admin can access clinic page management.');

$contentDeniedResponse = runScenario($tree, 'content-admin-denied-child');
check(str_contains($contentDeniedResponse, 'HTTP_STATUS=403'), 'Content Admin receives HTTP 403 for staff APIs.');

echo strtoupper($tree) . " authorization checks passed.\n";
