<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/storage.php';

handleCors();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = trim((string) getParam('action', ''));
$db = Database::getInstance();

if ($method === 'GET') {
    $content = loadFrontPageContent($db);
    $hero = $content['siteConfig']['heroSection'] ?? defaultFrontPageConfig()['heroSection'];
    $admin = getParam('admin', '') === '1';
    if (!$admin) {
        if (($hero['published'] ?? true) !== true) errorResponse('Hero section is unpublished.', 404);
        successResponse(['hero' => $hero], 'Published hero retrieved');
    }
    requirePermission('manage_homepage_content');
    $draftStmt = $db->prepare("SELECT setting_value FROM site_settings WHERE setting_key='heroDraft' LIMIT 1");
    $draftStmt->execute();
    $draftRow = $draftStmt->fetchColumn();
    $draft = $draftRow ? json_decode((string) $draftRow, true) : null;
    if (!is_array($draft)) $draft = $hero;
    successResponse([
        'published' => $hero,
        'draft' => $draft,
        'versions' => [],
    ], 'Administrator hero retrieved');
}

requireMethod('POST');
$user = requirePermission('manage_homepage_content');
requireCsrfToken();
$input = getJsonInput();

if (!is_array($input)) errorResponse('A valid Hero configuration is required.', 422);
$hero = $input['hero'] ?? $input;
if (!is_array($hero)) errorResponse('A valid Hero configuration is required.', 422);

$allowed = [
    'language','introBadgeEn','introBadgeBn','taglineEn','taglineBn','subheadingEn','subheadingBn',
    'heroTaglineEn','heroTaglineBn','heroDescriptionEn','heroDescriptionBn','cta1Label','cta1LabelBn',
    'cta2Label','cta2LabelBn','patientCareTextEn','patientCareTextBn','service1LabelEn',
    'service1LabelBn','service2LabelEn','service2LabelBn','service3LabelEn','service3LabelBn',
    'published',
];
$draft = [];
foreach ($allowed as $key) {
    if (array_key_exists($key, $hero)) $draft[$key] = $hero[$key];
}
if (isset($draft['language']) && !in_array($draft['language'], ['en','bn'], true)) {
    errorResponse('Invalid Hero language.', 422);
}

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $content = loadFrontPageContent($db);
    $siteConfig = $content['siteConfig'];
    $current = $siteConfig['heroSection'] ?? defaultFrontPageConfig()['heroSection'];

    if ($action === 'save_draft' || $action === '') {
        $draftConfig = mergeFrontPageContent($current, $draft);
        saveFrontPageSetting($db, 'heroDraft', $draftConfig, (int) ($user['id'] ?? 0));
        logAudit((int) $user['id'], null, 'save_draft', 'hero_section', null, $draftConfig);
        $db->commit();
        successResponse(['hero' => $draftConfig], 'Hero draft saved');
    }

    if ($action === 'publish') {
        $published = mergeFrontPageContent($current, $draft);
        $published['published'] = true;
        saveFrontPageSetting($db, 'siteConfig', mergeFrontPageContent($siteConfig, ['heroSection' => $published]), (int) ($user['id'] ?? 0));
        $db->exec("
            CREATE TABLE IF NOT EXISTS hero_section_versions (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                version_number INT UNSIGNED NOT NULL,
                hero_data JSON NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'draft',
                created_by BIGINT UNSIGNED NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                published_by BIGINT UNSIGNED NULL,
                published_at DATETIME NULL,
                PRIMARY KEY (id),
                UNIQUE KEY uq_hero_version_number (version_number),
                KEY idx_hero_status_created (status, created_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        $versionNumber = (int) $db->query("SELECT COALESCE(MAX(version_number), 0) + 1 FROM hero_section_versions")->fetchColumn();
        $versionStmt = $db->prepare("
            INSERT INTO hero_section_versions
                (version_number, hero_data, status, created_by, published_by, published_at)
            VALUES
                (:version_number, :hero_data, 'published', :actor, :actor, NOW())
        ");
        $versionStmt->execute([
            ':version_number' => $versionNumber,
            ':hero_data' => json_encode($published, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':actor' => (int) ($user['id'] ?? 0),
        ]);
        logAudit((int) $user['id'], null, 'publish', 'hero_section', $current, $published);
        $db->commit();
        successResponse(['hero' => $published], 'Hero published');
    }

    if ($action === 'unpublish') {
        $unpublished = mergeFrontPageContent($current, ['published' => false]);
        saveFrontPageSetting($db, 'siteConfig', mergeFrontPageContent($siteConfig, ['heroSection' => $unpublished]), (int) ($user['id'] ?? 0));
        logAudit((int) $user['id'], null, 'unpublish', 'hero_section', $current, $unpublished);
        $db->commit();
        successResponse(['hero' => $unpublished], 'Hero unpublished');
    }

    if ($action === 'reset') {
        $defaults = defaultFrontPageConfig()['heroSection'];
        saveFrontPageSetting($db, 'siteConfig', mergeFrontPageContent($siteConfig, ['heroSection' => $defaults]), (int) ($user['id'] ?? 0));
        saveFrontPageSetting($db, 'heroDraft', $defaults, (int) ($user['id'] ?? 0));
        logAudit((int) $user['id'], null, 'reset', 'hero_section', $current, $defaults);
        $db->commit();
        successResponse(['hero' => $defaults], 'Hero reset to default');
    }
    errorResponse('Unknown Hero action.', 400);
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Hero section operation failed: ' . $e->getMessage());
    errorResponse('Could not update Hero section.', 500);
}
