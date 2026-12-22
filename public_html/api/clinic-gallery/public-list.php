<?php
require_once __DIR__ . '/common.php';
require_once __DIR__ . '/../frontpage/storage.php';

handleCors();
requireMethod('GET');

$page = max(1, (int) getParam('page', 1));
$limit = min(60, max(1, (int) getParam('limit', 24)));
$categoryId = filter_var(getParam('category_id'), FILTER_VALIDATE_INT);
$offset = ($page - 1) * $limit;

try {
    $db = Database::getInstance();
    $where = 'WHERE i.is_published = 1';
    $params = [];
    if ($categoryId !== false && $categoryId !== null && $categoryId > 0) {
        $where .= ' AND i.category_id = :category_id';
        $params[':category_id'] = $categoryId;
    }
    $count = $db->prepare("SELECT COUNT(*) FROM clinic_gallery_images i $where");
    $count->execute($params);
    $total = (int) $count->fetchColumn();

    $stmt = $db->prepare(
        'SELECT i.id, i.title, i.caption, i.caption_bn, i.alt_text, i.category_id, '
        . 'c.name AS category, i.image_path, i.thumbnail_path, i.image_width, i.image_height, i.is_featured '
        . 'FROM clinic_gallery_images i LEFT JOIN clinic_gallery_categories c ON c.id = i.category_id '
        . "$where ORDER BY i.sort_order ASC, i.id ASC LIMIT :limit OFFSET :offset"
    );
    foreach ($params as $key => $value) $stmt->bindValue($key, $value, PDO::PARAM_INT);
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $images = array_map('clinicGalleryPublicFields', $stmt->fetchAll(PDO::FETCH_ASSOC));

    // Keep not-yet-migrated legacy photos public until the administrator has
    // verified their physical copies. The legacy setting is never modified.
    $config = loadFrontPageContent($db)['siteConfig'];
    $legacy = $config['gallerySection']['photos'] ?? [];
    if ($page === 1 && $categoryId === false && is_array($legacy)) {
        $migrated = $db->query(
            'SELECT legacy_source_id FROM clinic_gallery_images WHERE legacy_source_id IS NOT NULL'
        )->fetchAll(PDO::FETCH_COLUMN);
        $migratedIds = array_fill_keys(array_map('strval', $migrated), true);
        foreach ($legacy as $index => $photo) {
            if (!is_array($photo) || !is_string($photo['dataUrl'] ?? null)) continue;
            $legacyId = (string) ($photo['id'] ?? 'legacy-' . $index);
            if (isset($migratedIds[$legacyId])) continue;
            $unmigratedLegacy[] = [
                'id' => 'legacy-' . rawurlencode($legacyId),
                'title' => (string) ($photo['title'] ?? ''),
                'caption' => (string) ($photo['caption'] ?? ''),
                'caption_bn' => (string) ($photo['captionBn'] ?? ''),
                'alt_text' => (string) ($photo['altText'] ?? $photo['caption'] ?? ''),
                'category_id' => null,
                'category' => null,
                'image_url' => $photo['dataUrl'],
                'thumbnail_url' => $photo['dataUrl'],
                'width' => 0,
                'height' => 0,
                'is_featured' => false,
                'legacy' => true,
            ];
        }
    }
    $unmigratedLegacy = [];
    $legacyCount = count($unmigratedLegacy);
    $totalWithLegacy = $total + $legacyCount;
    if ($page === 1) {
        $images = array_slice(array_merge($images, $unmigratedLegacy), 0, $limit);
    }
    $combinedCount = count($images);
    $categories = $db->query(
        'SELECT id, name FROM clinic_gallery_categories WHERE is_active = 1 ORDER BY sort_order, name'
    )->fetchAll(PDO::FETCH_ASSOC);
    successResponse([
        'images' => $images,
        'categories' => array_map(static fn (array $category): array => [
            'id' => (int) $category['id'],
            'name' => (string) $category['name'],
        ], $categories),
        'pagination' => ['page' => $page, 'limit' => $limit, 'total' => $totalWithLegacy, 'has_more' => $page * $limit < $totalWithLegacy],
    ], 'Published clinic gallery retrieved');
} catch (Throwable $e) {
    error_log('Clinic gallery public list error: ' . $e->getMessage());
    errorResponse('Could not load the clinic gallery.', 500);
}
