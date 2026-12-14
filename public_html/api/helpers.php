<?php
/**
 * API Helper Functions
 *
 * Common utilities for all API endpoints.
 */

require_once __DIR__ . '/config_loader.php';
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/db_helper.php';

// ─── Response Helpers ─────────────────────────────────────────────────────
// All endpoints ultimately return via the standard Response class.
// These legacy helpers are retained as thin aliases so existing endpoints
// automatically conform to the Response::ok()/Response::error() architecture.

function jsonResponse(mixed $data, int $statusCode = 200): void {
    if (is_array($data) && isset($data['success'])) {
        if ($data['success']) {
            Response::ok($data['data'] ?? null, $data['message'] ?? 'Success', $statusCode ?: 200);
        }
        Response::error($data['message'] ?? 'Error', $statusCode ?: 400, $data['errors'] ?? null);
    }
    Response::sendJson($data, $statusCode);
}

function successResponse(mixed $data = null, string $message = 'Success'): void {
    Response::ok($data, $message, 200);
}

function errorResponse(string $message, int $statusCode = 400, mixed $errors = null): void {
    Response::error($message, $statusCode, $errors);
}

// ─── Request Helpers ──────────────────────────────────────────────────────

function getJsonInput(): array {
    $raw = file_get_contents('php://input');
    if (empty($raw)) return [];
    $data = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        errorResponse('Invalid JSON input', 400);
    }
    if (!is_array($data)) {
        errorResponse('A JSON object is required.', 400);
    }
    return $data;
}

function getParam(string $key, mixed $default = null): mixed {
    // Check GET, POST, then JSON body
    if (isset($_GET[$key])) return $_GET[$key];
    if (isset($_POST[$key])) return $_POST[$key];

    static $jsonInput = null;
    if ($jsonInput === null) {
        $jsonInput = getJsonInput();
    }
    return $jsonInput[$key] ?? $default;
}

function getMethod(): string {
    // For CLI (php -r, cron jobs), return 'CLI' so requireMethod() passes through
    return $_SERVER['REQUEST_METHOD'] ?? 'CLI';
}

function requireMethod(string ...$methods): void {
    $method = getMethod();
    // Allow CLI mode to pass through for cron jobs / maintenance scripts
    if ($method === 'CLI') return;
    if (!in_array($method, $methods)) {
        errorResponse('Method not allowed. Allowed: ' . implode(', ', $methods), 405);
    }
}

// ─── Rate Limiting ─────────────────────────────────────────────────────────

function checkRateLimit(string $identifier = '', int $maxAttempts = 100, int $windowSeconds = 60): void {
    if (empty($identifier)) {
        $identifier = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    }

    // Use provided limits or fall back to configuration defaults
    if ($maxAttempts <= 0) $maxAttempts = RATE_LIMIT_MAX;
    if ($windowSeconds <= 0) $windowSeconds = RATE_LIMIT_WINDOW;

    $rateLimitDir = __DIR__ . '/../../server-data/ratelimit';
    if (!is_dir($rateLimitDir) && !@mkdir($rateLimitDir, 0750, true) && !is_dir($rateLimitDir)) {
        error_log('Rate limiter storage directory could not be created.');
        errorResponse('Rate limiting is temporarily unavailable.', 503);
    }

    $file = $rateLimitDir . '/' . md5($identifier) . '.json';
    $handle = @fopen($file, 'c+');
    if ($handle === false) {
        error_log('Rate limiter counter could not be opened.');
        errorResponse('Rate limiting is temporarily unavailable.', 503);
    }

    if (!flock($handle, LOCK_EX)) {
        fclose($handle);
        error_log('Rate limiter counter could not be locked.');
        errorResponse('Rate limiting is temporarily unavailable.', 503);
    }

    $retryAfter = null;
    $storageError = null;
    try {
        rewind($handle);
        $contents = stream_get_contents($handle);
        if ($contents === false) {
            throw new RuntimeException('Unable to read rate limiter counter.');
        }

        $existing = json_decode($contents, true);
        $now = time();
        $data = is_array($existing)
            && isset($existing['count'], $existing['reset'])
            && is_numeric($existing['count'])
            && is_numeric($existing['reset'])
            && (int) $existing['reset'] > $now
                ? ['count' => (int) $existing['count'], 'reset' => (int) $existing['reset']]
                : ['count' => 0, 'reset' => $now + $windowSeconds];
        $data['count']++;

        rewind($handle);
        if (!ftruncate($handle, 0)) {
            throw new RuntimeException('Unable to reset rate limiter counter.');
        }
        $encoded = json_encode($data, JSON_THROW_ON_ERROR);
        if (fwrite($handle, $encoded) !== strlen($encoded) || !fflush($handle)) {
            throw new RuntimeException('Unable to persist rate limiter counter.');
        }

        if ($data['count'] > $maxAttempts) {
            $retryAfter = max(1, $data['reset'] - $now);
        }
    } catch (\Throwable $e) {
        $storageError = $e;
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }

    if ($storageError !== null) {
        error_log('Rate limiter storage error: ' . $storageError->getMessage());
        errorResponse('Rate limiting is temporarily unavailable.', 503);
    }
    if ($retryAfter !== null) {
        header('Retry-After: ' . $retryAfter);
        errorResponse('Rate limit exceeded. Try again later.', 429, [
            'retry_after' => $retryAfter,
            'limit' => $maxAttempts,
            'window' => $windowSeconds,
        ]);
    }
}

// ─── Auth / Database Error Logging ──────────────────────────────────────────

/**
 * Structured, server-side logging for authentication/persistence events.
 *
 * Writes a single-line entry to the configured PHP error log so failures are
 * diagnosable from cPanel. Credentials, password hashes and tokens must never
 * be passed in $context.
 */
function authError(string $event, string $message, array $context = []): void {
    $suffix = '';
    if (!empty($context)) {
        $encoded = json_encode($context, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $suffix = ' | ' . ($encoded === false ? '{}' : $encoded);
    }

    error_log(sprintf(
        '[auth:%s] %s%s | ip=%s',
        $event,
        $message,
        $suffix,
        $_SERVER['REMOTE_ADDR'] ?? 'cli'
    ));
}

/**
 * Log a non-fatal auth notice.
 */
function authErrorNotice(string $event, string $message, array $context = []): void {
    authError($event, $message, $context);
}

/**
 * Stable per-request identifier used to correlate logs with responses.
 */
function getRequestId(): string {
    static $requestId = null;

    if ($requestId === null) {
        $requestId = $_SERVER['HTTP_X_REQUEST_ID'] ?? bin2hex(random_bytes(8));
    }

    return (string) $requestId;
}

/**
 * Translate a PDO/MySQL error into a safe client-facing message.
 *
 * Never returns raw SQL, DSN, credentials or driver text to the browser.
 */
function authDbMessage(Throwable $error): string {
    $sqlState = method_exists($error, 'errorInfo') && isset($error->errorInfo[0])
        ? (string) $error->errorInfo[0]
        : '';

    return match ($sqlState) {
        '23000' => 'A database constraint was violated. Please check the submitted details.',
        '42S02' => 'The registration table is missing or not migrated in MySQL.',
        '42000' => 'The database schema does not match the expected structure.',
        '28000' => 'Database authentication failed. Check the configured DB credentials.',
        default  => 'A database error occurred while processing your request.',
    };
}

/**
 * Translate a Throwable into a client-safe HTTP/JSON error.
 *
 * Logs the real driver message server-side and returns a meaningful status:
 *  - 1045/1044/1049/2002 -> 503 database unavailable (config/connection)
 *  - 1146 (table missing)   -> 500 incomplete schema
 *  - 1062 (duplicate)       -> 409 conflict
 *  - anything else          -> 500 database error
 */
function dbErrorResponse(Throwable $e, string $endpoint, array $context = []): void {
    $driverCode = 0;
    if ($e instanceof PDOException) {
        $driverCode = (int) ($e->errorInfo[1] ?? 0);
    }

    authError('db', $endpoint . ': ' . $e->getMessage(), $context + [
        'driver_code' => $driverCode,
        'sql_state'   => $e instanceof PDOException ? ($e->errorInfo[0] ?? null) : null,
        'request_id'  => getRequestId(),
    ]);

    switch ($driverCode) {
        case 1045:
        case 1044:
        case 1049:
        case 2002:
        case 2003:
            errorResponse('Database is not configured or unreachable. Please contact the administrator.', 503);
            break;

        case 1146:
            errorResponse('Database schema is incomplete. A required table is missing. Please contact the administrator.', 500);
            break;

        case 1062:
            errorResponse('This record already exists.', 409);
            break;

        default:
            errorResponse(authDbMessage($e), 500);
    }

    exit;
}

/**
 * Assert that a write statement actually changed a row.
 *
 * Guards against "returned success but nothing was persisted" failures.
 */
function assertRowsAffected(PDOStatement $stmt, string $endpoint, string $operation): void {
    $affected = $stmt->rowCount();

    if ($affected < 1) {
        authError('db', "{$operation} affected 0 rows", [
            'endpoint'    => $endpoint,
            'affected_rows' => $affected,
            'request_id'  => getRequestId(),
        ]);

        errorResponse(
            "The {$operation} did not modify any record in the database. No changes were saved.",
            500
        );
    }
}

// ─── Auth Schema Guard ──────────────────────────────────────────────────────

/**
 * Ensure the `users` table has every column the auth flow writes to.
 *
 * The PHP code is the source of truth for which columns must exist. If a
 * restored/older database is missing one, registration would fail with a
 * cryptic SQL error; this self-heals instead.
 *
 * Uses information_schema to check before ALTERing so it is safe on both
 * MySQL and MariaDB, and safe to call on every request.
 *
 * @return array{ok:bool,added:string[],missing:string[],error:?string}
 */
function ensureUsersSchema(PDO $db): array
{
    $required = [
        'designation'          => 'VARCHAR(10) DEFAULT NULL',
        'degree'               => 'VARCHAR(255) DEFAULT NULL',
        'hospital_name'        => 'VARCHAR(255) DEFAULT NULL',
        'registration_status'  => "ENUM('approved','pending','rejected','suspended','deactivated') NOT NULL DEFAULT 'approved'",
        'approval_status'      => "VARCHAR(32) DEFAULT NULL",
        'requested_category'   => 'VARCHAR(100) DEFAULT NULL',
        'actual_role'          => 'VARCHAR(64) DEFAULT NULL',
        'department'           => 'VARCHAR(255) DEFAULT NULL',
        'approved_by'          => 'BIGINT UNSIGNED DEFAULT NULL',
        'approved_at'          => 'TIMESTAMP NULL DEFAULT NULL',
        'rejection_reason'     => 'VARCHAR(1000) DEFAULT NULL',
    ];

    $result = ['ok' => true, 'added' => [], 'missing' => [], 'error' => null];

    try {
        $dbName = (string) $db->query('SELECT DATABASE()')->fetchColumn();
        if ($dbName === '') {
            $result['ok'] = false;
            $result['error'] = 'No database selected';
            return $result;
        }

        $check = $db->prepare(
            'SELECT COLUMN_NAME FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = \'users\' AND COLUMN_NAME IN ('
            . implode(',', array_fill(0, count($required), '?')) . ')'
        );
        $check->execute(array_merge([$dbName], array_keys($required)));

        $present = array_map('strval', $check->fetchAll(PDO::FETCH_COLUMN) ?: []);
        $absent = array_diff(array_keys($required), $present);

        if (empty($absent)) {
            return $result;
        }

        foreach ($absent as $column) {
            $safeColumn = str_replace('`', '``', $column);
            $db->exec("ALTER TABLE `users` ADD COLUMN `{$safeColumn}` " . $required[$column]);
            $result['added'][] = $column;
            authErrorNotice('ensureUsersSchema', 'Added missing users column: ' . $column);
        }
    } catch (Throwable $e) {
        $result['ok'] = false;
        $result['error'] = $e->getMessage();
        authError('ensureUsersSchema', $e->getMessage());
    }

    return $result;
}

/**
 * Roles accepted by the staff registration and approval flow.
 * Single source of truth so register.php and approve.php cannot drift apart.
 */
function staffRoles(): array {
    return [
        'consultant_doctor', 'medical_officer', 'intern_doctor',
        'nurse', 'staff', 'reception', 'doctor',
        'assistant_registrar', 'registrar',
        'assistant_professor', 'associate_professor', 'professor',
        'pharmacist', 'laboratory_staff', 'accountant',
    ];
}

function doctorRoles(): array {
    return [
        'doctor','consultant_doctor','medical_officer','intern_doctor',
        'assistant_professor','associate_professor','professor',
    ];
}

// ─── Input Validation ──────────────────────────────────────────────────────

function validateRequired(array $data, array $fields): ?array {
    $missing = [];
    foreach ($fields as $field) {
        if (!isset($data[$field]) || (is_string($data[$field]) && trim($data[$field]) === '')) {
            $missing[] = $field;
        }
    }
    return empty($missing) ? null : $missing;
}

function sanitizeString(string $value): string {
    $value = strip_tags($value);
    $value = trim($value);
    return htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function sanitizeEmail(string $email): string {
    $email = filter_var($email, FILTER_SANITIZE_EMAIL);
    return filter_var($email, FILTER_VALIDATE_EMAIL) ? strtolower($email) : '';
}

function sanitizePhone(string $phone): string {
    // Allow digits, +, -, (, ), and spaces
    return preg_replace('/[^0-9+\-\(\) ]/', '', trim($phone));
}

// ─── Password Validation ───────────────────────────────────────────────────

function validatePasswordStrength(string $password): ?string {
    if (trim($password) === '') {
        return 'Password is required';
    }
    return null;
}

// ─── Pagination ────────────────────────────────────────────────────────────

function getPaginationParams(): array {
    $page = max(1, (int) getParam('page', 1));
    $limit = min(100, max(1, (int) getParam('limit', 20)));
    $offset = ($page - 1) * $limit;

    return [
        'page' => $page,
        'limit' => $limit,
        'offset' => $offset,
    ];
}

function paginatedResponse(array $items, int $total, int $page, int $limit): void {
    $totalPages = ceil($total / $limit);

    successResponse([
        'items' => $items,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'total_pages' => $totalPages,
            'has_more' => $page < $totalPages,
        ],
    ]);
}

// ─── File Upload Helpers ───────────────────────────────────────────────────

function handleFileUpload(string $fieldName, string $subDir = ''): ?string {
    if (!isset($_FILES[$fieldName])) {
        return null;
    }

    $file = $_FILES[$fieldName];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        errorResponse('The uploaded file could not be received.', 400);
    }
    if (!isset($file['tmp_name'], $file['name'], $file['size'])
        || !is_uploaded_file($file['tmp_name'])) {
        errorResponse('Invalid uploaded file.', 400);
    }

    // Validate file size
    if (!is_numeric($file['size']) || (int) $file['size'] < 1) {
        errorResponse('The uploaded file is empty or invalid.', 400);
    }
    if ((int) $file['size'] > MAX_UPLOAD_SIZE) {
        errorResponse('File too large. Maximum: ' . (MAX_UPLOAD_SIZE / 1024 / 1024) . 'MB', 413);
    }

    // Validate extension
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, ALLOWED_EXTENSIONS, true)) {
        errorResponse('File type not allowed. Allowed: ' . implode(', ', ALLOWED_EXTENSIONS), 415);
    }

    // Validate MIME type
    $allowedMimesByExtension = [
        'jpg' => ['image/jpeg'],
        'jpeg' => ['image/jpeg'],
        'png' => ['image/png'],
        'gif' => ['image/gif'],
        'webp' => ['image/webp'],
        'pdf' => ['application/pdf'],
        'doc' => ['application/msword'],
        'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    ];
    if (!isset($allowedMimesByExtension[$ext])) {
        errorResponse('File type not allowed.', 415);
    }
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo === false) {
        errorResponse('Unable to validate the uploaded file type.', 500);
    }
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    if (!is_string($mimeType) || !in_array($mimeType, $allowedMimesByExtension[$ext], true)) {
        errorResponse('Invalid file type.', 415);
    }

    if ($subDir !== '' && !preg_match('/^[a-zA-Z0-9_-]{1,40}$/', $subDir)) {
        errorResponse('Invalid upload destination.', 422);
    }

    $baseUploadDir = realpath(UPLOAD_DIR);
    if ($baseUploadDir === false) {
        if (!mkdir(UPLOAD_DIR, 0755, true) && !is_dir(UPLOAD_DIR)) {
            errorResponse('Unable to initialize the upload directory.', 500);
        }
        $baseUploadDir = realpath(UPLOAD_DIR);
    }
    if ($baseUploadDir === false) {
        errorResponse('Unable to resolve the upload directory.', 500);
    }

    $uploadDir = $baseUploadDir . DIRECTORY_SEPARATOR . ($subDir !== '' ? $subDir : '');
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
        errorResponse('Unable to create the upload destination.', 500);
    }
    $resolvedUploadDir = realpath($uploadDir);
    if ($resolvedUploadDir === false
        || ($resolvedUploadDir !== $baseUploadDir
            && !str_starts_with($resolvedUploadDir, $baseUploadDir . DIRECTORY_SEPARATOR))) {
        errorResponse('Invalid upload destination.', 422);
    }

    // Generate unique filename
    $filename = uniqid() . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
    $filepath = $resolvedUploadDir . DIRECTORY_SEPARATOR . $filename;

    if (!move_uploaded_file($file['tmp_name'], $filepath)) {
        errorResponse('Failed to save uploaded file', 500);
    }

    return UPLOAD_URL . '/' . ($subDir !== '' ? $subDir . '/' : '') . $filename;
}

// ─── Logging ───────────────────────────────────────────────────────────────

function logAudit(
    int|null $userId,
    int|null $patientId,
    string $action,
    string $entityType,
    int|null $entityId = null,
    mixed $oldValues = null,
    mixed $newValues = null,
    ?string $actorRole = null,
    ?string $actorType = null,
    ?int $actorId = null
): void {
        $db = Database::getInstance();
        // Use null for unauthenticated actions — FK is ON DELETE SET NULL
        // Verify user_id exists in users table to prevent FK violations
        $safeUserId = null;
        if ($userId !== null && $userId > 0) {
            $checkStmt = $db->prepare('SELECT 1 FROM users WHERE id = ?');
            $checkStmt->execute([$userId]);
            if ($checkStmt->fetchColumn()) {
                $safeUserId = $userId;
            }
        }
        // Verify patient_id exists in patients table if provided
        $safePatientId = null;
        if ($patientId !== null && $patientId > 0) {
            $checkStmt = $db->prepare('SELECT 1 FROM patients WHERE id = ?');
            $checkStmt->execute([$patientId]);
            if ($checkStmt->fetchColumn()) {
                $safePatientId = $patientId;
            }
        }
        $sanitizeMetadata = static function (mixed $value): mixed {
            if (is_array($value)) {
                $blocked = [
                    'password', 'password_hash', 'token', 'session_token', 'csrf_token',
                    'api_key', 'private_key', 'card_number', 'pin',
                ];
                $clean = [];
                foreach ($value as $key => $item) {
                    if (is_string($key) && in_array(strtolower($key), $blocked, true)) continue;
                    $clean[$key] = $sanitizeMetadata($item);
                }
                return $clean;
            }
            return $value;
        };
        $module = match (strtolower((string) $entityType)) {
            'patient' => 'patients',
            'appointment' => 'appointments',
            'prescription' => 'prescriptions',
            'investigation' => 'investigations',
            'procedure_order', 'procedure' => 'procedures',
            'payment', 'invoice', 'refund', 'receipt' => 'financial',
            'user', 'staff' => 'staff',
            default => strtolower((string) $entityType),
        };
        $params = [
            ':user_id' => $safeUserId,
            ':patient_id' => $safePatientId,
            ':action' => $action,
            ':entity_type' => $entityType,
            ':entity_id' => $entityId,
            ':module' => $module,
            ':old_values' => $oldValues ? json_encode($sanitizeMetadata($oldValues), JSON_UNESCAPED_UNICODE) : null,
            ':new_values' => $newValues ? json_encode($sanitizeMetadata($newValues), JSON_UNESCAPED_UNICODE) : null,
            ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? ($_SERVER['SERVER_ADDR'] ?? '127.0.0.1'),
            ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'CLI',
            ':result' => 'success',
            ':actor_role' => $actorRole,
            ':metadata' => json_encode(array_filter([
                'actor_type' => $actorType,
                'actor_id' => $actorId,
            ], static fn($value) => $value !== null), JSON_UNESCAPED_UNICODE),
        ];
        $columns = $db->query("SHOW COLUMNS FROM audit_logs")->fetchAll(PDO::FETCH_COLUMN);
        $actorRoleInsert = in_array('actor_role', $columns, true);
        $metadataInsert = in_array('metadata', $columns, true);
        if (in_array('module', $columns, true) && in_array('result', $columns, true)) {
            $actorColumns = $actorRoleInsert ? ', actor_role' : '';
            $actorValues = $actorRoleInsert ? ', :actor_role' : '';
            $metadataColumns = $metadataInsert ? ', metadata' : '';
            $metadataValues = $metadataInsert ? ', :metadata' : '';
            $stmt = $db->prepare('
                INSERT INTO audit_logs
                    (user_id, patient_id, action, module, entity_type, entity_id,
                     old_values, new_values, ip_address, user_agent, result
                     ' . $actorColumns . $metadataColumns . ')
                VALUES
                    (:user_id, :patient_id, :action, :module, :entity_type, :entity_id,
                     :old_values, :new_values, :ip_address, :user_agent, :result
                     ' . $actorValues . $metadataValues . ')
            ');
        } else {
            $stmt = $db->prepare('
                INSERT INTO audit_logs
                    (user_id, patient_id, action, entity_type, entity_id,
                     old_values, new_values, ip_address, user_agent)
                VALUES
                    (:user_id, :patient_id, :action, :entity_type, :entity_id,
                     :old_values, :new_values, :ip_address, :user_agent)
            ');
            unset($params[':module'], $params[':result'], $params[':actor_role'], $params[':metadata']);
        }
        $stmt->execute($params);
}

// ─── Session Helpers ───────────────────────────────────────────────────────

/**
 * Whether the current request arrived over HTTPS (directly or via proxy).
 */
function isSecureCookieRequest(): bool {
    $https = strtolower(trim((string) ($_SERVER['HTTPS'] ?? '')));
    if ($https !== '' && $https !== 'off' && $https !== '0') {
        return true;
    }

    if ((int) ($_SERVER['SERVER_PORT'] ?? 0) === 443) {
        return true;
    }

    $forwardedProto = explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''), 2)[0];
    return strtolower(trim($forwardedProto)) === 'https';
}

/**
 * Start the PHP session used for CSRF tokens and session fixation defence.
 * Returns the active session id, or an empty string when sessions are disabled.
 */
function startAuthSession(): string {
    if (session_status() === PHP_SESSION_ACTIVE) {
        return (string) session_id();
    }

    if (PHP_SAPI === 'cli' || session_status() === PHP_SESSION_DISABLED) {
        return '';
    }

    if (headers_sent()) {
        authError('session', 'Cannot start PHP session: headers already sent');
        return '';
    }

    $secure = isSecureCookieRequest();
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.cookie_secure', $secure ? '1' : '0');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');

    session_set_cookie_params([
        'lifetime' => SESSION_LIFETIME,
        'path' => '/',
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    if (!session_start()) {
        authError('session', 'session_start() returned false', [
            'status' => session_status(),
        ]);
        return '';
    }

    return (string) session_id();
}

// ─── CORS & Pre-flight ─────────────────────────────────────────────────────

function handleCors(): void {
    // CORS is handled in .htaccess, but ensure pre-flight works
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if ($method === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}