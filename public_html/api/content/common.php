<?php

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';

function publicContentAdmin(): array
{
    return requirePermission('manage_homepage_content');
}

function publicContentKey(string $key): string
{
    if (!in_array($key, ['about', 'clinic_page'], true)) {
        errorResponse('Unknown public content type.', 404);
    }
    return $key;
}

function publicContentDocument(PDO $db, string $key, string $status): ?array
{
    $stmt = $db->prepare(
        'SELECT id, content_key, status, revision, content, updated_at, published_at
         FROM public_content_documents
         WHERE content_key = :content_key AND status = :status
         LIMIT 1'
    );
    $stmt->execute([
        ':content_key' => $key,
        ':status' => $status,
    ]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) {
        return null;
    }

    $content = json_decode((string) $row['content'], true);
    if (!is_array($content)) {
        error_log('Invalid public content JSON for ' . $key . '/' . $status);
        errorResponse('Stored public content is invalid.', 500);
    }

    return [
        'id' => (int) $row['id'],
        'content_key' => (string) $row['content_key'],
        'status' => (string) $row['status'],
        'revision' => (int) $row['revision'],
        'content' => $content,
        'updated_at' => (string) $row['updated_at'],
        'published_at' => $row['published_at'] !== null ? (string) $row['published_at'] : null,
    ];
}

function publicContentSaveDocument(
    PDO $db,
    string $key,
    string $status,
    array $content,
    ?int $actorId,
    ?int $expectedRevision = null
): array {
    $existing = publicContentDocument($db, $key, $status);
    if ($expectedRevision !== null && (!$existing || (int) $existing['revision'] !== $expectedRevision)) {
        errorResponse('This draft has changed. Reload it before saving.', 409);
    }

    $revision = $existing ? (int) $existing['revision'] + 1 : 1;
    $publishedColumns = $status === 'published'
        ? ', published_by, published_at'
        : '';
    $publishedValues = $status === 'published'
        ? ', :published_by, NOW()'
        : '';
    $publishedUpdate = $status === 'published'
        ? ', published_by = VALUES(published_by), published_at = NOW()'
        : '';
    $encoded = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);

    $stmt = $db->prepare(
        'INSERT INTO public_content_documents
            (content_key, status, revision, content, created_by, updated_by'
            . $publishedColumns . ')
         VALUES
            (:content_key, :status, :revision, :content, :actor_id, :actor_id'
            . $publishedValues . ')
         ON DUPLICATE KEY UPDATE
            revision = VALUES(revision),
            content = VALUES(content),
            updated_by = VALUES(updated_by),
            updated_at = NOW()'
            . $publishedUpdate
    );
    $params = [
        ':content_key' => $key,
        ':status' => $status,
        ':revision' => $revision,
        ':content' => $encoded,
        ':actor_id' => $actorId,
    ];
    if ($status === 'published') {
        $params[':published_by'] = $actorId;
    }
    $stmt->execute($params);

    return publicContentDocument($db, $key, $status) ?? [];
}

function publicContentCreateVersion(
    PDO $db,
    string $key,
    array $content,
    ?int $actorId
): int {
    $stmt = $db->prepare(
        'SELECT COALESCE(MAX(version_number), 0) + 1
         FROM public_content_versions
         WHERE content_key = :content_key'
    );
    $stmt->execute([':content_key' => $key]);
    $version = (int) $stmt->fetchColumn();
    $encoded = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    $insert = $db->prepare(
        'INSERT INTO public_content_versions
            (content_key, version_number, content, created_by, published_by, published_at)
         VALUES
            (:content_key, :version_number, :content, :actor_id, :actor_id, NOW())'
    );
    $insert->execute([
        ':content_key' => $key,
        ':version_number' => $version,
        ':content' => $encoded,
        ':actor_id' => $actorId,
    ]);
    return $version;
}

function publicContentVersions(PDO $db, string $key): array
{
    $stmt = $db->prepare(
        'SELECT id, version_number, content, published_by, published_at
         FROM public_content_versions
         WHERE content_key = :content_key
         ORDER BY version_number DESC
         LIMIT 20'
    );
    $stmt->execute([':content_key' => $key]);
    return array_map(static function (array $row): array {
        $content = json_decode((string) $row['content'], true);
        return [
            'id' => (int) $row['id'],
            'version_number' => (int) $row['version_number'],
            'content' => is_array($content) ? $content : [],
            'published_by' => isset($row['published_by']) ? (int) $row['published_by'] : null,
            'published_at' => (string) $row['published_at'],
        ];
    }, $stmt->fetchAll(PDO::FETCH_ASSOC));
}

function publicContentCleanText(mixed $value, int $maxLength, string $field): string
{
    if (!is_string($value)) {
        errorResponse($field . ' must be text.', 422, ['field'=>$field,'code'=>'invalid_type']);
    }
    $value = trim($value);
    if (mb_strlen($value) > $maxLength) {
        errorResponse($field . ' is too long.', 422, ['field'=>$field,'code'=>'too_long','max'=>$maxLength]);
    }
    return $value;
}

function publicContentCleanStringList(mixed $value, int $maxItems, int $maxLength, string $field): array
{
    if (!is_array($value) || ($value !== [] && array_is_list($value) === false)) {
        errorResponse($field . ' must be an array.', 422, ['field'=>$field,'code'=>'invalid_type']);
    }
    if (count($value) > $maxItems) {
        errorResponse($field . ' contains too many items.', 422, ['field'=>$field,'code'=>'too_many_items','max'=>$maxItems]);
    }
    $clean = [];
    foreach ($value as $item) {
        $text = publicContentCleanText($item, $maxLength, $field);
        if ($text !== '') {
            $clean[] = $text;
        }
    }
    return $clean;
}

function publicContentCleanBool(mixed $value, string $field): bool
{
    if (!is_bool($value)) {
        errorResponse($field . ' must be boolean.', 422, ['field'=>$field,'code'=>'invalid_type']);
    }

    function publicContentCleanInteger(mixed $value, int $min, int $max, string $field): int
    {
        if (is_string($value) && preg_match('/^-?\d+$/', trim($value)) === 1) {
            $value = (int) trim($value);
        }
        if (!is_int($value) || $value < $min || $value > $max) {
            errorResponse($field . ' must be an integer between ' . $min . ' and ' . $max . '.', 422, [
                'field' => $field,
                'code' => 'invalid_range',
            ]);
        }
        return $value;
    }

    function publicContentCleanStringListUnique(mixed $value, int $maxItems, int $maxLength, string $field): array
    {
        $items = publicContentCleanStringList($value, $maxItems, $maxLength, $field);
        $seen = [];
        $unique = [];
        foreach ($items as $item) {
            $key = mb_strtolower($item);
            if (isset($seen[$key])) continue;
            $seen[$key] = true;
            $unique[] = $item;
        }
        return $unique;
    }

    function publicContentDocumentForUpdate(PDO $db, string $key, string $status): ?array
    {
        $stmt = $db->prepare(
            'SELECT id, content_key, status, revision, content, updated_at, published_at
             FROM public_content_documents
             WHERE content_key = :content_key AND status = :status
             LIMIT 1 FOR UPDATE'
        );
        $stmt->execute([':content_key'=>$key, ':status'=>$status]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) return null;
        $content = json_decode((string)$row['content'], true);
        if (!is_array($content)) errorResponse('Stored public content is invalid.', 500);
        return [
            'id'=>(int)$row['id'], 'content_key'=>(string)$row['content_key'],
            'status'=>(string)$row['status'], 'revision'=>(int)$row['revision'],
            'content'=>$content, 'updated_at'=>(string)$row['updated_at'],
            'published_at'=>$row['published_at'] !== null ? (string)$row['published_at'] : null,
        ];
    }

    function publicContentVersionForUpdate(PDO $db, string $key, int $versionId): ?array
    {
        $stmt = $db->prepare(
            'SELECT id, content_key, version_number, content, published_by, published_at
             FROM public_content_versions
             WHERE content_key=:content_key AND id=:id
             LIMIT 1 FOR UPDATE'
        );
        $stmt->execute([':content_key'=>$key, ':id'=>$versionId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) return null;
        $content = json_decode((string)$row['content'], true);
        return [
            'id'=>(int)$row['id'], 'version_number'=>(int)$row['version_number'],
            'content'=>is_array($content) ? $content : null,
            'published_by'=>isset($row['published_by']) ? (int)$row['published_by'] : null,
            'published_at'=>(string)$row['published_at'],
        ];
    }
    return $value;
}

function publicContentValidateGalleryIds(PDO $db, array $ids): array
{
    $ids = array_values(array_unique(array_map('intval', $ids)));
    foreach ($ids as $id) {
        if ($id < 1) {
            errorResponse('Gallery image identifiers are invalid.', 422);
        }
    }
    if ($ids === []) {
        return [];
    }
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $db->prepare(
        "SELECT id FROM clinic_gallery_images
         WHERE is_published = 1 AND id IN ($placeholders)"
    );
    $stmt->execute($ids);
    $publishedIds = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    if (count($publishedIds) !== count($ids)) {
        errorResponse('One or more selected gallery images are not published.', 422);
    }
    return $ids;
}
