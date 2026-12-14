<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/authorization.php';

function announcementAdmin(): array {
    $user = requireAuth();
    if (!isAnnouncementAdministrator($user)) {
        errorResponse('Only Super Admin and authorized Administrator accounts can manage announcements.', 403);
    }
    if (!hasPermission($user, 'manage_announcements')) {
        errorResponse('You do not have permission to manage announcements.', 403);
    }
    return $user;
}

function announcementUserId(array $user): ?int {
    return ($user['session_type'] ?? '') === 'user' ? (int) $user['id'] : null;
}

function sanitizeAnnouncementHtml(string $html): string {
    $allowed = '<p><br><strong><b><em><i><u><ul><ol><li><blockquote><a><span>';
    $clean = strip_tags($html, $allowed);
    $clean = preg_replace('/\s+on[a-zA-Z0-9_-]+\s*=\s*(["\']).*?\1/iu', '', $clean);
    $clean = preg_replace('/\s+style\s*=\s*(["\']).*?\1/iu', '', $clean);
    $clean = preg_replace_callback('/<([a-z]+)\b[^>]*>/iu', static function (array $match): string {
        $tag = strtolower($match[1]);
        if ($tag !== 'a') return '<' . $tag . '>';
        if (preg_match('/\bhref\s*=\s*(["\'])(.*?)\1/iu', $match[0], $href)) {
            $url = trim(html_entity_decode($href[2], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
            $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
            if (str_starts_with($url, '/') || in_array($scheme, ['http', 'https'], true)) {
                return '<a href="' . htmlspecialchars($url, ENT_QUOTES | ENT_HTML5, 'UTF-8') . '">';
            }
        }
        return '<a>';
    }, $clean);
    $clean = preg_replace('/javascript\s*:/iu', '', $clean);
    return trim($clean);
}

function validateAnnouncementUrl(mixed $value): ?string {
    if ($value === null || $value === '') return null;
    if (!is_string($value)) errorResponse('Button URL must be text.', 422);
    $url = trim($value);
    if (strlen($url) > 1000) errorResponse('Button URL is too long.', 422);
    if (preg_match('/\s/', $url)) errorResponse('Button URL is invalid.', 422);
    if (str_starts_with($url, '/') && !str_starts_with($url, '//')) return $url;
    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
    if (!in_array($scheme, ['http', 'https'], true)) errorResponse('Button URL must use HTTP or HTTPS.', 422);
    return $url;
}

function normalizeAnnouncementDate(mixed $value, bool $required = false): ?string {
    if ($value === null || $value === '') return null;
    if (!is_string($value)) errorResponse('Dates must be text values.', 422);
    $value = trim($value);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?$/', $value)) {
        errorResponse('Invalid announcement date.', 422);
    }
    $seconds = strlen($value) === 19;
    $hasT = str_contains($value, 'T');
    $format = $seconds
        ? ($hasT ? 'Y-m-d\TH:i:s' : 'Y-m-d H:i:s')
        : ($hasT ? 'Y-m-d\TH:i' : 'Y-m-d H:i');
    $formats = [$format];
    $dhaka = new DateTimeZone('Asia/Dhaka');
    foreach ($formats as $format) {
        $date = DateTimeImmutable::createFromFormat('!' . $format, $value, $dhaka);
        $errors = DateTimeImmutable::getLastErrors();
        if ($date !== false && (!is_array($errors) || ($errors['warning_count'] === 0 && $errors['error_count'] === 0))) {
            return $date->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
        }
    }
    errorResponse('Invalid announcement date.', 422);
}

function announcementUtcNow(): string {
    return (new DateTimeImmutable('now', new DateTimeZone('UTC')))->format('Y-m-d H:i:s');
}

function formatAnnouncementDateForDhaka(?string $value): ?string {
    if ($value === null || $value === '') return null;
    $date = DateTimeImmutable::createFromFormat('Y-m-d H:i:s', $value, new DateTimeZone('UTC'));
    if ($date === false) return $value;
    return $date->setTimezone(new DateTimeZone('Asia/Dhaka'))->format('Y-m-d H:i:s');
}

function effectiveAnnouncementStatus(array $row, string $utcNow): string {
    if ((string) ($row['status'] ?? '') === 'archived') return 'archived';
    if (!(bool) (int) ($row['is_enabled'] ?? 0)) return 'disabled';
    if ((string) ($row['status'] ?? '') === 'draft' || !(bool) (int) ($row['is_published'] ?? 0)) return 'draft';
    if (!empty($row['expires_at']) && strcmp((string) $row['expires_at'], $utcNow) <= 0) return 'expired';
    if (!empty($row['start_at']) && strcmp((string) $row['start_at'], $utcNow) > 0) return 'scheduled';
    return 'published';
}

function announcementRow(PDOStatement $stmt): array {
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ?: [];
}

function logAnnouncementAudit(array $user, string $action, int|null $entityId, mixed $oldValues, mixed $newValues): void {
    $actorId = (int) ($user['id'] ?? 0);
    $actorType = (string) ($user['session_type'] ?? 'unknown');
    $actorRole = (string) ($user['role'] ?? 'unknown');
    $userId = announcementUserId($user);
    logAudit($userId, null, $action, 'homepage_announcement', $entityId, $oldValues, $newValues, $actorRole, $actorType, $actorId);
}
