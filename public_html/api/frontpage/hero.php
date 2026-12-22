<?php

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/storage.php';
require_once __DIR__ . '/hero_schema.php';

handleCors();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = trim((string) getParam('action', ''));
$db = Database::getInstance();
$heroLockName = 'hero_section_lifecycle';
$heroLockAcquired = false;

function releaseHeroLifecycleLock(PDO $db, string $lockName): void
{
    try {
        $stmt = $db->prepare('SELECT RELEASE_LOCK(:lock_name)');
        $stmt->execute([':lock_name' => $lockName]);
    } catch (Throwable $e) {
        error_log('Could not release Hero lifecycle lock: ' . $e->getMessage());
    }
}

function requireHeroAdministrator(): array
{
    $user = requirePermission('manage_hero_section');
    if (!in_array((string) ($user['role'] ?? ''), [
        'super_admin',
        'system_admin',
        'admin',
        'administrator',
    ], true)) {
        errorResponse('Access denied. Hero management is restricted to administrators.', 403);
    }
    return $user;
}

function heroDraftFromDatabase(PDO $db, array $published): array
{
    $stmt = $db->prepare(
        "SELECT setting_value FROM site_settings WHERE setting_key = 'heroDraft' LIMIT 1"
    );
    $stmt->execute();
    $raw = $stmt->fetchColumn();
    if (!is_string($raw) || $raw === '') {
        return heroConfigForStorage($published);
    }
    try {
        $draft = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException $e) {
        error_log('Invalid Hero draft JSON: ' . $e->getMessage());
        return heroConfigForStorage($published);
    }
    return is_array($draft)
        ? heroConfigForStorage($draft)
        : heroConfigForStorage($published);
}

function heroAudit(PDO $db, array $actor, string $action, array $previous, array $next, array $details = []): void
{
    $stmt = $db->prepare(
        'INSERT INTO hero_section_audit
            (actor_type, actor_id, actor_role, action, outcome, previous_config,
             new_config, version_id, version_number, revision, details)
         VALUES
            (:actor_type, :actor_id, :actor_role, :action, :outcome, :previous_config,
             :new_config, :version_id, :version_number, :revision, :details)'
    );
    $stmt->execute([
        ':actor_type' => $actor['actor_type'],
        ':actor_id' => $actor['actor_id'],
        ':actor_role' => $actor['actor_role'],
        ':action' => $action,
        ':outcome' => 'success',
        ':previous_config' => json_encode($previous, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ':new_config' => json_encode($next, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ':version_id' => $details['version_id'] ?? null,
        ':version_number' => $details['version_number'] ?? null,
        ':revision' => $details['revision'] ?? null,
        ':details' => json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);
}

function heroRevisionFromRequest(array $input): int
{
    $revision = filter_var($input['expected_revision'] ?? null, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 0],
    ]);
    if ($revision === false || $revision === null) {
        errorResponse('A valid expected_revision is required.', 422);
    }
    return (int) $revision;
}

function assertHeroRevision(int $expected, int $actual): void
{
    if ($expected !== $actual) {
        errorResponse('The Hero has changed elsewhere. Reload the latest draft before saving.', 409, [
            'current_revision' => $actual,
        ]);
    }
}

function heroVersionActorName(PDO $db, string $type, int $id): ?string
{
    if ($type === 'user') {
        $stmt = $db->prepare('SELECT full_name FROM users WHERE id = :id LIMIT 1');
    } elseif ($type === 'admin_content') {
        $stmt = $db->prepare('SELECT display_name FROM admin_accounts WHERE id = :id LIMIT 1');
    } else {
        return null;
    }
    $stmt->execute([':id' => $id]);
    $name = $stmt->fetchColumn();
    return is_string($name) && $name !== '' ? $name : null;
}

if ($method === 'GET') {
    $content = loadFrontPageContent($db);
    $published = heroConfigForStorage(
        $content['siteConfig']['heroSection'] ?? defaultFrontPageConfig()['heroSection']
    );
    $admin = getParam('admin', '') === '1' || getParam('history', '') === '1';
    if (!$admin) {
        if (($published['published'] ?? true) !== true) {
            errorResponse('Hero section is unpublished.', 404);
        }
        successResponse(['hero' => heroConfigForClient($published)], 'Published hero retrieved');
    }

    $user = requireHeroAdministrator();
    $draft = heroDraftFromDatabase($db, $published);
    if (getParam('history', '') === '1') {
        $page = max(1, (int) getParam('page', 1));
        $limit = min(50, max(1, (int) getParam('limit', 20)));
        $offset = ($page - 1) * $limit;
        $count = (int) $db->query('SELECT COUNT(*) FROM hero_section_versions')->fetchColumn();
        $stmt = $db->prepare(
            'SELECT id, version_number, hero_data, status, change_description,
                    source_revision, created_by, created_by_actor_type, created_by_actor_id,
                    created_by_actor_role, created_at, published_by_actor_type,
                    published_by_actor_id, published_by_actor_role, published_at,
                    published_by
             FROM hero_section_versions
             ORDER BY version_number DESC
             LIMIT :limit OFFSET :offset'
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $versions = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $data = json_decode((string) $row['hero_data'], true);
            $createdType = (string) ($row['created_by_actor_type'] ?? '');
            $createdId = (int) ($row['created_by_actor_id'] ?? 0);
            if ($createdId < 1 && (int) ($row['created_by'] ?? 0) > 0) {
                $createdType = 'user';
                $createdId = (int) $row['created_by'];
            }
            $publishedType = (string) ($row['published_by_actor_type'] ?? '');
            $publishedId = (int) ($row['published_by_actor_id'] ?? 0);
            if ($publishedId < 1 && (int) ($row['published_by'] ?? 0) > 0) {
                $publishedType = 'user';
                $publishedId = (int) $row['published_by'];
            }
            $versions[] = [
                'id' => (int) $row['id'],
                'version_number' => (int) $row['version_number'],
                'status' => (string) $row['status'],
                'change_description' => $row['change_description'],
                'source_revision' => (int) $row['source_revision'],
                'created_at' => $row['created_at'],
                'created_actor' => [
                    'type' => $createdType,
                    'id' => $createdId,
                    'role' => (string) ($row['created_by_actor_role'] ?? ''),
                    'name' => $createdId > 0 ? heroVersionActorName($db, $createdType, $createdId) : null,
                ],
                'published_at' => $row['published_at'],
                'published_actor' => $publishedId > 0 ? [
                    'type' => $publishedType,
                    'id' => $publishedId,
                    'role' => (string) ($row['published_by_actor_role'] ?? ''),
                    'name' => heroVersionActorName($db, $publishedType, $publishedId),
                ] : null,
                'hero' => is_array($data) ? heroConfigForClient($data) : null,
            ];
        }
        successResponse([
            'versions' => $versions,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $count,
                'total_pages' => (int) ceil($count / $limit),
            ],
        ], 'Hero version history retrieved');
    }

    successResponse([
        'published' => heroConfigForClient($published),
        'draft' => heroConfigForClient($draft),
        'versions' => [],
    ], 'Administrator hero retrieved');
}

requireMethod('POST');
$user = requireHeroAdministrator();
requireCsrfToken();
$input = getJsonInput();
$heroPatch = $input['hero'] ?? $input;
if (!is_array($heroPatch)) {
    errorResponse('A valid Hero configuration is required.', 422);
}
$actor = heroActorFromUser($user);
$legacyUserId = heroUserIdForLegacyFk($user);

try {
    $db->beginTransaction();
    $lockStmt = $db->prepare('SELECT GET_LOCK(:lock_name, 10)');
    $lockStmt->execute([':lock_name' => $heroLockName]);
    $heroLockAcquired = ((int) $lockStmt->fetchColumn()) === 1;
    if (!$heroLockAcquired) {
        $db->rollBack();
        errorResponse('The Hero is currently being updated. Please retry.', 503);
    }
    $db->prepare(
        "SELECT setting_key FROM site_settings
         WHERE setting_key IN ('siteConfig','heroDraft')
         ORDER BY setting_key FOR UPDATE"
    )->execute();
    $db->prepare('SELECT id FROM hero_section_versions ORDER BY id FOR UPDATE')->execute();
    $content = loadFrontPageContent($db);
    $siteConfig = $content['siteConfig'];
    $published = heroConfigForStorage($siteConfig['heroSection'] ?? defaultFrontPageConfig()['heroSection']);
    $draft = heroDraftFromDatabase($db, $published);

    if ($action === 'save_draft' || $action === '') {
        $expected = heroRevisionFromRequest($input);
        assertHeroRevision($expected, (int) $draft['revision']);
        $patch = [];
        foreach (array_keys(heroConfigFields()) as $field) {
            if (array_key_exists($field, $heroPatch)) {
                $patch[$field] = $heroPatch[$field];
            }
        }
        unset($patch['published']);
        $merged = mergeFrontPageContent($draft, $patch);
        $next = validateHeroConfig($merged);
        $next['revision'] = (int) $draft['revision'] + 1;
        $next['updated_at'] = date('Y-m-d H:i:s');
        saveFrontPageSetting($db, 'heroDraft', $next, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        heroAudit($db, $actor, 'save_draft', $draft, $next, ['revision' => $next['revision']]);
        $db->commit();
        releaseHeroLifecycleLock($db, $heroLockName);
        successResponse(['hero' => heroConfigForClient($next)], 'Hero draft saved');
    }

    if ($action === 'publish') {
        $expected = heroRevisionFromRequest($input);
        assertHeroRevision($expected, (int) $draft['revision']);
        $next = validateHeroConfig($draft);
        $next['published'] = true;
        $next['revision'] = (int) $draft['revision'] + 1;
        $next['updated_at'] = date('Y-m-d H:i:s');
        $versionNumber = (int) $db->query(
            'SELECT COALESCE(MAX(version_number), 0) + 1 FROM hero_section_versions'
        )->fetchColumn();
        $versionStmt = $db->prepare(
            'INSERT INTO hero_section_versions
                (version_number, hero_data, status, change_description, source_revision,
                 created_by, created_by_actor_type, created_by_actor_id, created_by_actor_role,
                 published_by, published_by_actor_type, published_by_actor_id,
                 published_by_actor_role, published_at)
             VALUES
                (:version_number, :hero_data, :status, :description, :source_revision,
                 :legacy_user_id, :actor_type, :actor_id, :actor_role,
                 :legacy_user_id, :actor_type, :actor_id, :actor_role, NOW())'
        );
        $versionStmt->execute([
            ':version_number' => $versionNumber,
            ':hero_data' => json_encode($next, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':status' => 'published',
            ':description' => 'Published current Hero draft',
            ':source_revision' => (int) $draft['revision'],
            ':legacy_user_id' => $legacyUserId,
            ':actor_type' => $actor['actor_type'],
            ':actor_id' => $actor['actor_id'],
            ':actor_role' => $actor['actor_role'],
        ]);
        $versionId = (int) $db->lastInsertId();
        $siteConfig['heroSection'] = $next;
        saveFrontPageSetting($db, 'siteConfig', $siteConfig, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        saveFrontPageSetting($db, 'heroDraft', $next, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        heroAudit($db, $actor, 'publish', $published, $next, [
            'version_id' => $versionId,
            'version_number' => $versionNumber,
            'revision' => $next['revision'],
        ]);
        $db->commit();
        releaseHeroLifecycleLock($db, $heroLockName);
        successResponse([
            'hero' => heroConfigForClient($next),
            'version' => ['id' => $versionId, 'version_number' => $versionNumber],
        ], 'Hero published');
    }

    if ($action === 'unpublish') {
        $expected = heroRevisionFromRequest($input);
        assertHeroRevision($expected, (int) $draft['revision']);
        $next = $published;
        $next['published'] = false;
        $next['revision'] = (int) $published['revision'] + 1;
        $next['updated_at'] = date('Y-m-d H:i:s');
        $nextDraft = $draft;
        $nextDraft['revision'] = (int) $draft['revision'] + 1;
        $nextDraft['updated_at'] = $next['updated_at'];
        $siteConfig['heroSection'] = $next;
        saveFrontPageSetting($db, 'siteConfig', $siteConfig, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        saveFrontPageSetting($db, 'heroDraft', $nextDraft, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        heroAudit($db, $actor, 'unpublish', $published, $next, ['revision' => $next['revision']]);
        $db->commit();
        releaseHeroLifecycleLock($db, $heroLockName);
        successResponse(['hero' => heroConfigForClient($next)], 'Hero unpublished');
    }

    if ($action === 'reset_draft' || $action === 'reset') {
        $expected = heroRevisionFromRequest($input);
        assertHeroRevision($expected, (int) $draft['revision']);
        $next = heroConfigForStorage(defaultFrontPageConfig()['heroSection']);
        $next['published'] = (bool) ($published['published'] ?? true);
        $next['revision'] = (int) $draft['revision'] + 1;
        $next['updated_at'] = date('Y-m-d H:i:s');
        saveFrontPageSetting($db, 'heroDraft', $next, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        heroAudit($db, $actor, 'reset_draft', $draft, $next, ['revision' => $next['revision']]);
        $db->commit();
        releaseHeroLifecycleLock($db, $heroLockName);
        successResponse(['hero' => heroConfigForClient($next)], 'Hero draft reset to defaults');
    }

    if ($action === 'restore') {
        $expected = heroRevisionFromRequest($input);
        assertHeroRevision($expected, (int) $draft['revision']);
        $versionId = filter_var($input['version_id'] ?? null, FILTER_VALIDATE_INT, [
            'options' => ['min_range' => 1],
        ]);
        if ($versionId === false || $versionId === null) {
            errorResponse('A valid version_id is required.', 422);
        }
        $stmt = $db->prepare('SELECT hero_data, version_number FROM hero_section_versions WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => (int) $versionId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) {
            errorResponse('Hero version not found.', 404);
        }
        $snapshot = json_decode((string) $row['hero_data'], true);
        if (!is_array($snapshot)) {
            errorResponse('The selected Hero version is invalid.', 422);
        }
        $next = validateHeroConfig($snapshot);
        $next['published'] = (bool) ($published['published'] ?? true);
        $next['revision'] = (int) $draft['revision'] + 1;
        $next['updated_at'] = date('Y-m-d H:i:s');
        saveFrontPageSetting($db, 'heroDraft', $next, $legacyUserId, $actor['actor_type'], $actor['actor_id']);
        heroAudit($db, $actor, 'restore_draft', $draft, $next, [
            'version_id' => (int) $versionId,
            'version_number' => (int) $row['version_number'],
            'revision' => $next['revision'],
        ]);
        $db->commit();
        releaseHeroLifecycleLock($db, $heroLockName);
        successResponse([
            'hero' => heroConfigForClient($next),
            'restored_version' => (int) $row['version_number'],
        ], 'Hero version restored as a draft');
    }

    errorResponse('Unknown Hero action.', 400);
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    if ($heroLockAcquired) {
        releaseHeroLifecycleLock($db, $heroLockName);
    }
    if ($e instanceof ApiError) {
        throw $e;
    }
    error_log('Hero section operation failed: ' . $e->getMessage());
    errorResponse('Could not update Hero section.', 500);
}
