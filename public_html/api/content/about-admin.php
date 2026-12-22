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

function validateAboutDocument(PDO $db, array $input): array
{
    if (!is_array($input)) errorResponse('About content must be an object.', 422);
    $homepageGalleryVisible=publicContentCleanBool($input['homepageGalleryVisible'] ?? false,'homepageGalleryVisible');
    $homepageGalleryImageIds=$input['homepageGalleryImageIds'] ?? [];
    if(!is_array($homepageGalleryImageIds)||($homepageGalleryImageIds!==[]&&array_is_list($homepageGalleryImageIds)===false)) errorResponse('homepageGalleryImageIds must be an array.',422);
    if(count($homepageGalleryImageIds)>6) errorResponse('Homepage gallery cannot contain more than 6 photographs.',422);
    $homepageGalleryImageIds=publicContentValidateGalleryIds($db,array_map('intval',$homepageGalleryImageIds));
    return [
        'visible' => publicContentCleanBool($input['visible'] ?? false, 'visible'),
        'clinicNameEn' => publicContentCleanText($input['clinicNameEn'] ?? '', 160, 'clinicNameEn'),
        'clinicNameBn' => publicContentCleanText($input['clinicNameBn'] ?? '', 160, 'clinicNameBn'),
        'descriptionEn' => publicContentCleanText($input['descriptionEn'] ?? '', 4000, 'descriptionEn'),
        'descriptionBn' => publicContentCleanText($input['descriptionBn'] ?? '', 4000, 'descriptionBn'),
        'yearsExperience' => publicContentCleanInteger($input['yearsExperience'] ?? 0, 0, 100, 'yearsExperience'),
        'patientCount' => publicContentCleanText($input['patientCount'] ?? '', 80, 'patientCount'),
        'doctorCount' => publicContentCleanInteger($input['doctorCount'] ?? 0, 0, 1000, 'doctorCount'),
        'specialties' => publicContentCleanStringListUnique($input['specialties'] ?? [], 30, 160, 'specialties'),
        'specialtiesBn' => publicContentCleanStringListUnique($input['specialtiesBn'] ?? [], 30, 160, 'specialtiesBn'),
        'affiliations' => publicContentCleanStringListUnique($input['affiliations'] ?? [], 30, 160, 'affiliations'),
        'affiliationsBn' => publicContentCleanStringListUnique($input['affiliationsBn'] ?? [], 30, 160, 'affiliationsBn'),
        'homepageGalleryVisible' => $homepageGalleryVisible,
        'homepageGalleryImageIds' => $homepageGalleryImageIds,
    ];
}

try {
    $db->beginTransaction();
    $draft = publicContentDocumentForUpdate($db, 'about', 'draft');
    $published = publicContentDocumentForUpdate($db, 'about', 'published');
    $db->prepare('SELECT id FROM public_content_versions WHERE content_key=:key ORDER BY id FOR UPDATE')
        ->execute([':key'=>'about']);
    if ($action === 'save_draft') {
        if ($revision === null && $draft !== null) {
            errorResponse('A draft revision is required to save About content.', 409, [
                'current_revision' => (int)$draft['revision'],
            ]);
        }
        if ($revision !== null) {
            if (!$draft || (int)$draft['revision'] !== $revision) {
                errorResponse('The About draft has changed. Reload it before saving.', 409, [
                    'current_revision' => $draft ? (int)$draft['revision'] : 0,
                ]);
            }
        }
        $content = validateAboutDocument($db, $input['content'] ?? []);
        $saved = publicContentSaveDocument($db, 'about', 'draft', $content, (int) $user['id'], $revision);
        logAudit((int) $user['id'], null, 'save_draft', 'about_content', null, $content);
        $db->commit();
        successResponse(['draft' => $saved], 'About draft saved');
    }
    if ($action === 'publish') {
        if ($revision === null) {
            errorResponse('A draft revision is required to publish About content.', 422);
        }
        if (!$draft || (int)$draft['revision'] !== $revision) {
            errorResponse('The About draft is unavailable or stale.', 409, [
                'current_revision' => $draft ? (int)$draft['revision'] : 0,
            ]);
        }
        $content = validateAboutDocument($db, $draft['content']);
        if ($content['visible']) {
            if (trim($content['clinicNameEn']) === '' && trim($content['clinicNameBn']) === '') {
                errorResponse('Published About content needs a clinic name.', 422, ['field'=>'clinicNameEn']);
            }
            if (trim($content['descriptionEn']) === '' && trim($content['descriptionBn']) === '') {
                errorResponse('Published About content needs an English or Bangla description.', 422, [
                    'field'=>'descriptionEn',
                ]);
            }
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
    if ($action === 'restore') {
        $versionId = isset($input['version_id']) ? filter_var($input['version_id'], FILTER_VALIDATE_INT) : false;
        if ($versionId === false || $versionId < 1) {
            errorResponse('A valid About version id is required.', 422);
        }
        if ($revision === null) {
            errorResponse('A draft revision is required to restore About content.', 422);
        }
        if (!$draft || (int)$draft['revision'] !== $revision) {
            errorResponse('The About draft is unavailable or stale.', 409, [
                'current_revision' => $draft ? (int)$draft['revision'] : 0,
            ]);
        }
        $version = publicContentVersionForUpdate($db, 'about', (int)$versionId);
        if (!$version) errorResponse('About version not found.', 404);
        if (!is_array($version['content'])) errorResponse('The selected About version is invalid.', 422);
        $content = validateAboutDocument($db, $version['content']);
        $nextRevision = (int)$draft['revision'] + 1;
        $saved = publicContentSaveDocument($db, 'about', 'draft', $content, (int)$user['id'], $revision);
        $saved['revision'] = $nextRevision;
        logAudit((int)$user['id'], null, 'restore_draft', 'about_content', null, [
            'restored_version_id'=>(int)$versionId,
            'restored_version_number'=>(int)$version['version_number'],
            'revision'=>$nextRevision,
        ]);
        $db->commit();
        $saved = publicContentDocument($db, 'about', 'draft') ?? $saved;
        successResponse([
            'draft'=>$saved,
            'restored_version'=>(int)$version['version_number'],
        ], 'About version restored as a draft');
    }
    errorResponse('Unknown About action.', 400);
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    if ($e instanceof ApiError) {
        throw $e;
    }
    error_log('About content operation failed: ' . $e->getMessage());
    errorResponse('Could not update About content.', 500);
}
