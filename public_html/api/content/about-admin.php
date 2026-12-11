<?php

require_once __DIR__ . '/common.php';

handleCors();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$db = Database::getInstance();

if ($method === 'GET') {
    publicContentAdmin();
    successResponse([
        'draft' => publicContentDocument($db, 'about', 'draft'),
        'published' => publicContentDocument($db, 'about', 'published'),
        'versions' => publicContentVersions($db, 'about'),
    ], 'About content management data retrieved');
}

requireMethod('POST');
$user = publicContentAdmin();
requireCsrfToken();
$input = getJsonInput();
$action = (string) ($input['action'] ?? '');
$revision = isset($input['revision']) ? (int) $input['revision'] : null;

function validateAboutDocument(array $input): array
{
    return [
        'visible' => publicContentCleanBool($input['visible'] ?? false, 'visible'),
        'clinicNameEn' => publicContentCleanText($input['clinicNameEn'] ?? '', 160, 'clinicNameEn'),
        'clinicNameBn' => publicContentCleanText($input['clinicNameBn'] ?? '', 160, 'clinicNameBn'),
        'descriptionEn' => publicContentCleanText($input['descriptionEn'] ?? '', 4000, 'descriptionEn'),
        'descriptionBn' => publicContentCleanText($input['descriptionBn'] ?? '', 4000, 'descriptionBn'),
        'yearsExperience' => max(0, min(100, (int) ($input['yearsExperience'] ?? 0))),
        'patientCount' => publicContentCleanText($input['patientCount'] ?? '', 80, 'patientCount'),
        'doctorCount' => max(0, min(1000, (int) ($input['doctorCount'] ?? 0))),
        'specialties' => publicContentCleanStringList($input['specialties'] ?? [], 30, 160, 'specialties'),
        'specialtiesBn' => publicContentCleanStringList($input['specialtiesBn'] ?? [], 30, 160, 'specialtiesBn'),
        'affiliations' => publicContentCleanStringList($input['affiliations'] ?? [], 30, 160, 'affiliations'),
        'affiliationsBn' => publicContentCleanStringList($input['affiliationsBn'] ?? [], 30, 160, 'affiliationsBn'),
    ];
}

try {
    $db->beginTransaction();
    if ($action === 'save_draft') {
        if ($revision === null && publicContentDocument($db, 'about', 'draft') !== null) {
            errorResponse('The About draft has changed. Reload it before saving.', 409);
        }
        $content = validateAboutDocument($input['content'] ?? []);
        $saved = publicContentSaveDocument($db, 'about', 'draft', $content, (int) $user['id'], $revision);
        logAudit((int) $user['id'], null, 'save_draft', 'about_content', null, $content);
        $db->commit();
        successResponse(['draft' => $saved], 'About draft saved');
    }
    if ($action === 'publish') {
        if ($revision === null) {
            errorResponse('A draft revision is required to publish About content.', 422);
        }
        $draft = publicContentDocument($db, 'about', 'draft');
        if (!$draft || ($revision !== null && $draft['revision'] !== $revision)) {
            errorResponse('The About draft is unavailable or stale.', 409);
        }
        $content = validateAboutDocument($draft['content']);
        if ($content['visible'] && trim($content['descriptionEn']) === '' && trim($content['descriptionBn']) === '') {
            errorResponse('Published About content needs an English or Bangla description.', 422);
        }
        publicContentSaveDocument($db, 'about', 'published', $content, (int) $user['id']);
        publicContentCreateVersion($db, 'about', $content, (int) $user['id']);
        logAudit((int) $user['id'], null, 'publish', 'about_content', null, $content);
        $db->commit();
        successResponse([
            'published' => publicContentDocument($db, 'about', 'published'),
            'draft' => publicContentDocument($db, 'about', 'draft'),
        ], 'About content published');
    }
    errorResponse('Unknown About action.', 400);
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log('About content operation failed: ' . $e->getMessage());
    errorResponse('Could not update About content.', 500);
}
