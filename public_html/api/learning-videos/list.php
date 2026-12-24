<?php
/** Public catalog metadata. YouTube IDs and URLs are never returned here. */
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('GET');

try {
    $search = trim((string) getParam('search', ''));
    $category = trim((string) getParam('category', ''));
    $page = filter_var(getParam('page', 1), FILTER_VALIDATE_INT);
    $limit = filter_var(getParam('limit', 12), FILTER_VALIDATE_INT);
    $page = $page === false || $page < 1 ? 1 : $page;
    $limit = $limit === false ? 12 : max(1, min(20, $limit));
    if (mb_strlen($search) > 100) {
        errorResponse('Search text must be 100 characters or fewer.', 422);
    }
    if (mb_strlen($category) > 120) {
        errorResponse('Category must be 120 characters or fewer.', 422);
    }

    $db = Database::getInstance();
    $where = 'WHERE is_published = 1 '
        . 'AND (publication_status = "published" OR publication_status IS NULL) '
        . 'AND deleted_at IS NULL AND archived_at IS NULL';
    $params = [];

    if ($search !== '') {
        $escaped = str_replace(
            ['\\', '%', '_'],
            ['\\\\', '\\%', '\\_'],
            $search
        );
        $where .= ' AND (title LIKE :search_title '
            . 'OR description LIKE :search_description '
            . 'OR detailed_description LIKE :search_detailed '
            . 'OR category LIKE :search_category)';
        $pattern = '%' . $escaped . '%';
        $params[':search_title'] = $pattern;
        $params[':search_description'] = $pattern;
        $params[':search_detailed'] = $pattern;
        $params[':search_category'] = $pattern;
    }
    if ($category !== '') {
        $where .= ' AND category = :category';
        $params[':category'] = $category;
    }

    $countStmt = $db->prepare('SELECT COUNT(*) FROM learning_videos ' . $where);
    $countStmt->execute($params);
    $total = (int) $countStmt->fetchColumn();
    $totalPages = (int) ceil($total / $limit);
    if ($totalPages > 0 && $page > $totalPages) {
        $page = $totalPages;
    }
    $offset = ($page - 1) * $limit;

    $videoParams = $params;
    $videoParams[':limit'] = $limit;
    $videoParams[':offset'] = $offset;
    $videoStmt = $db->prepare(
        'SELECT id, title, description, category, thumbnail_url, duration_seconds, '
        . 'access_type, price, currency '
        . 'FROM learning_videos '
        . $where
        . ' ORDER BY is_featured DESC, display_order ASC, created_at DESC, id DESC '
        . 'LIMIT :limit OFFSET :offset'
    );
    foreach ($videoParams as $key => $value) {
        $videoStmt->bindValue($key, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
    }
    $videoStmt->execute();
    $videos = $videoStmt->fetchAll(PDO::FETCH_ASSOC);

    $categoryStmt = $db->prepare(
        'SELECT DISTINCT category FROM learning_videos '
        . 'WHERE is_published = 1 '
        . 'AND (publication_status = "published" OR publication_status IS NULL) '
        . 'AND deleted_at IS NULL AND archived_at IS NULL '
        . 'AND category IS NOT NULL AND TRIM(category) <> "" '
        . 'ORDER BY category ASC'
    );
    $categoryStmt->execute();
    $categories = array_values(array_filter(
        array_map(fn ($row) => (string) $row['category'], $categoryStmt->fetchAll(PDO::FETCH_ASSOC)),
        fn ($value) => $value !== ''
    ));

    successResponse([
        'videos' => array_map('learningVideoPublicFields', $videos),
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'total_pages' => $totalPages,
        ],
        'categories' => $categories,
    ], 'Video catalog retrieved');
} catch (Throwable $e) {
    error_log('Learning video catalog error: ' . $e->getMessage());
    errorResponse('Could not load the video catalog.', 500);
}
