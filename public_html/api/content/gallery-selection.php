<?php

require_once __DIR__ . '/common.php';
require_once __DIR__ . '/../clinic-gallery/common.php';

handleCors();
requireMethod('GET');

$rawIds = getParam('ids', '');
if (!is_string($rawIds) || mb_strlen($rawIds) > 200) {
    errorResponse('Invalid gallery image selection.', 400);
}
$ids = array_values(array_filter(array_map('intval', explode(',', $rawIds)), static fn (int $id): bool => $id > 0));
$ids = array_values(array_unique($ids));
if (count($ids) > 12) {
    errorResponse('Too many gallery images selected.', 400);
}

try {
    if ($ids === []) {
        successResponse(['images' => []], 'Selected gallery images retrieved');
    }
    $db = Database::getInstance();
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $db->prepare(
        'SELECT i.id, i.title, i.caption, i.caption_bn, i.alt_text, i.category_id,
                c.name AS category, i.image_path, i.thumbnail_path, i.image_width,
                i.image_height, i.is_featured
         FROM clinic_gallery_images i
         LEFT JOIN clinic_gallery_categories c ON c.id = i.category_id
         WHERE i.is_published = 1 AND i.id IN (' . $placeholders . ')
         ORDER BY FIELD(i.id, ' . $placeholders . ')'
    );
    $stmt->execute([...$ids, ...$ids]);
    $images = array_map('clinicGalleryPublicFields', $stmt->fetchAll(PDO::FETCH_ASSOC));
    successResponse(['images' => $images], 'Selected gallery images retrieved');
} catch (Throwable $e) {
    error_log('Clinic page gallery selection error: ' . $e->getMessage());
    errorResponse('Could not load selected gallery images.', 500);
}
