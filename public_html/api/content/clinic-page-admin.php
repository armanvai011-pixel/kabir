<?php

require_once __DIR__ . '/common.php';

handleCors();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$db = Database::getInstance();

if ($method === 'GET') {
    publicContentAdmin();
    successResponse([
        'draft' => publicContentDocument($db, 'clinic_page', 'draft'),
        'published' => publicContentDocument($db, 'clinic_page', 'published'),
        'versions' => publicContentVersions($db, 'clinic_page'),
    ], 'Clinic page management data retrieved');
}

requireMethod('POST');
$user = publicContentAdmin();
requireCsrfToken();
$input = getJsonInput();
$action = (string) ($input['action'] ?? '');
$revision = isset($input['revision']) ? (int) $input['revision'] : null;

function validateClinicPageDocument(PDO $db, array $input): array
{
    $sectionsInput = $input['sections'] ?? [];
    if (!is_array($sectionsInput) || ($sectionsInput !== [] && array_is_list($sectionsInput) === false)) {
        errorResponse('sections must be an array.', 422);
    }
    if (count($sectionsInput) > 20) {
        errorResponse('The clinic page has too many sections.', 422);
    }

    $allowedTypes = [
        'introduction', 'story', 'mission_vision_values', 'services',
        'facilities', 'patient_care', 'expectations', 'team',
        'location_contact',
    ];
    $seen = [];
    $sections = [];
    foreach ($sectionsInput as $section) {
        if (!is_array($section)) {
            errorResponse('Each clinic section must be an object.', 422);
        }
        $type = publicContentCleanText($section['type'] ?? '', 40, 'section.type');
        if (!in_array($type, $allowedTypes, true) || isset($seen[$type])) {
            errorResponse('Clinic section types are invalid or duplicated.', 422);
        }
        $seen[$type] = true;
        $galleryIds = $section['galleryImageIds'] ?? [];
        if (!is_array($galleryIds) || ($galleryIds !== [] && array_is_list($galleryIds) === false)) {
            errorResponse('galleryImageIds must be an array.', 422);
        }
        if (count($galleryIds) > 12) {
            errorResponse('A section cannot contain more than 12 gallery images.', 422);
        }
        $items = $section['items'] ?? [];
        if (!is_array($items) || ($items !== [] && array_is_list($items) === false)) {
            errorResponse('section.items must be an array.', 422);
        }
        if (count($items) > 12) {
            errorResponse('A section cannot contain more than 12 items.', 422);
        }
        $cleanItems = [];
        foreach ($items as $item) {
            if (!is_array($item)) {
                errorResponse('Each section item must be an object.', 422);
            }
            $cleanItems[] = [
                'id' => publicContentCleanText($item['id'] ?? '', 80, 'item.id'),
                'headingEn' => publicContentCleanText($item['headingEn'] ?? '', 160, 'item.headingEn'),
                'headingBn' => publicContentCleanText($item['headingBn'] ?? '', 160, 'item.headingBn'),
                'descriptionEn' => publicContentCleanText($item['descriptionEn'] ?? '', 1000, 'item.descriptionEn'),
                'descriptionBn' => publicContentCleanText($item['descriptionBn'] ?? '', 1000, 'item.descriptionBn'),
            ];
        }
        $sections[] = [
            'type' => $type,
            'visible' => publicContentCleanBool($section['visible'] ?? false, 'section.visible'),
            'headingEn' => publicContentCleanText($section['headingEn'] ?? '', 180, 'section.headingEn'),
            'headingBn' => publicContentCleanText($section['headingBn'] ?? '', 180, 'section.headingBn'),
            'descriptionEn' => publicContentCleanText($section['descriptionEn'] ?? '', 5000, 'section.descriptionEn'),
            'descriptionBn' => publicContentCleanText($section['descriptionBn'] ?? '', 5000, 'section.descriptionBn'),
            'galleryImageIds' => publicContentValidateGalleryIds($db, $galleryIds),
            'items' => $cleanItems,
        ];
    }

    return [
        'visible' => publicContentCleanBool($input['visible'] ?? false, 'visible'),
        'pageTitleEn' => publicContentCleanText($input['pageTitleEn'] ?? '', 180, 'pageTitleEn'),
        'pageTitleBn' => publicContentCleanText($input['pageTitleBn'] ?? '', 180, 'pageTitleBn'),
        'introEn' => publicContentCleanText($input['introEn'] ?? '', 1000, 'introEn'),
        'introBn' => publicContentCleanText($input['introBn'] ?? '', 1000, 'introBn'),
        'sections' => $sections,
    ];
}

try {
    $db->beginTransaction();
    if ($action === 'save_draft') {
        if ($revision === null && publicContentDocument($db, 'clinic_page', 'draft') !== null) {
            errorResponse('The clinic page draft has changed. Reload it before saving.', 409);
        }
        $content = validateClinicPageDocument($db, $input['content'] ?? []);
        $saved = publicContentSaveDocument($db, 'clinic_page', 'draft', $content, (int) $user['id'], $revision);
        logAudit((int) $user['id'], null, 'save_draft', 'clinic_page_content', null, $content);
        $db->commit();
        successResponse(['draft' => $saved], 'Clinic page draft saved');
    }
    if ($action === 'publish') {
        if ($revision === null) {
            errorResponse('A draft revision is required to publish the clinic page.', 422);
        }
        $draft = publicContentDocument($db, 'clinic_page', 'draft');
        if (!$draft || ($revision !== null && $draft['revision'] !== $revision)) {
            errorResponse('The clinic page draft is unavailable or stale.', 409);
        }
        $content = validateClinicPageDocument($db, $draft['content']);
        if ($content['visible'] && trim($content['pageTitleEn']) === '' && trim($content['pageTitleBn']) === '') {
            errorResponse('Published clinic page needs an English or Bangla title.', 422);
        }
        publicContentSaveDocument($db, 'clinic_page', 'published', $content, (int) $user['id']);
        publicContentCreateVersion($db, 'clinic_page', $content, (int) $user['id']);
        logAudit((int) $user['id'], null, 'publish', 'clinic_page_content', null, $content);
        $db->commit();
        successResponse([
            'published' => publicContentDocument($db, 'clinic_page', 'published'),
            'draft' => publicContentDocument($db, 'clinic_page', 'draft'),
        ], 'Clinic page published');
    }
    errorResponse('Unknown clinic page action.', 400);
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log('Clinic page operation failed: ' . $e->getMessage());
    errorResponse('Could not update clinic page.', 500);
}
