<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('GET');
$admin = testimonialAdmin();
testimonialRequirePermission($admin, 'view_testimonials');

$db = Database::getInstance();
$page = max(1, (int) getParam('page', 1));
$limit = min(100, max(1, (int) getParam('limit', 24)));
$offset = ($page - 1) * $limit;
$status = trim((string) getParam('status', ''));
$search = trim((string) getParam('search', ''));
$rating = filter_var(getParam('rating'), FILTER_VALIDATE_INT);
$dateFrom = trim((string) getParam('date_from', ''));
$dateTo = trim((string) getParam('date_to', ''));
$sort = getParam('sort', 'newest');

$where = ['deleted_at IS NULL'];
$params = [];
if (in_array($status, ['draft','pending','approved','published','rejected','archived','trashed'], true)) {
    if ($status === 'archived') $where[] = 'archived_at IS NOT NULL';
    elseif ($status === 'trashed') $where = ['deleted_at IS NOT NULL'];
    elseif ($status === 'published') $where[] = 'status = \'approved\' AND is_published = 1';
    elseif ($status === 'approved') $where[] = 'status = \'approved\'';
    else $where[] = 'status = :status';
    if (in_array($status, ['draft','pending','rejected'], true)) $params[':status'] = $status;
}
if ($status === 'trashed') $where = ['deleted_at IS NOT NULL'];
if ($search !== '') {
    $where[] = '(patient_name LIKE :search OR display_name LIKE :search OR testimonial_text LIKE :search OR testimonial_text_bn LIKE :search)';
    $params[':search'] = '%' . $search . '%';
}
if ($rating !== false && $rating >= 1 && $rating <= 5) {
    $where[] = 'rating = :rating';
    $params[':rating'] = $rating;
}
if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateFrom)) {
    $where[] = 'testimonial_date >= :date_from';
    $params[':date_from'] = $dateFrom;
}
if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateTo)) {
    $where[] = 'testimonial_date <= :date_to';
    $params[':date_to'] = $dateTo;
}
$whereSql = implode(' AND ', $where);
$count = $db->prepare("SELECT COUNT(*) FROM testimonials WHERE $whereSql");
$count->execute($params);
$total = (int) $count->fetchColumn();
$sortSql = $sort === 'oldest'
    ? 'created_at ASC'
    : ($sort === 'rating_desc'
        ? 'rating DESC, created_at DESC'
        : 'created_at DESC');
$stmt = $db->prepare("SELECT * FROM testimonials WHERE $whereSql ORDER BY $sortSql LIMIT :limit OFFSET :offset");
foreach ($params as $key => $value) $stmt->bindValue($key, $value);
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
paginatedResponse($stmt->fetchAll(PDO::FETCH_ASSOC), $total, $page, $limit);
