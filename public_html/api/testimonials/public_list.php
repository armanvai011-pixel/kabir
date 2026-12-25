<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';

handleCors();
requireMethod('GET');
$limit = min(50, max(1, (int) getParam('limit', 12)));
$page = max(1, (int) getParam('page', 1));
$offset = ($page - 1) * $limit;

try {
    $db = Database::getInstance();
    $count = $db->query(
        "SELECT COUNT(*) FROM testimonials
         WHERE status='approved' AND is_published=1 AND consent_status='granted'
           AND deleted_at IS NULL AND archived_at IS NULL"
    )->fetchColumn();
    $stmt = $db->prepare(
        "SELECT id, display_name, display_name_bn, is_anonymous,
                testimonial_text, testimonial_text_bn, rating, testimonial_date
         FROM testimonials
         WHERE status='approved' AND is_published=1 AND consent_status='granted'
           AND deleted_at IS NULL AND archived_at IS NULL
         ORDER BY testimonial_date DESC, id DESC
         LIMIT :limit OFFSET :offset"
    );
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $items = array_map(static function (array $row): array {
        return [
            'id' => (string) $row['id'],
            'patientName' => (int) $row['is_anonymous'] === 1 ? 'Verified Patient' : ($row['display_name'] ?: 'Verified Patient'),
            'patientNameBn' => (int) $row['is_anonymous'] === 1 ? 'বেনামী' : ($row['display_name_bn'] ?: ''),
            'quote' => (string) $row['testimonial_text'],
            'quoteBn' => (string) ($row['testimonial_text_bn'] ?? ''),
            'rating' => (int) $row['rating'],
            'date' => $row['testimonial_date'] ? (string) $row['testimonial_date'] : null,
        ];
    }, $stmt->fetchAll(PDO::FETCH_ASSOC));
    paginatedResponse($items, (int) $count, $page, $limit);
} catch (Throwable $e) {
    error_log('Public testimonial list failed: ' . $e->getMessage());
    errorResponse('Could not load testimonials.', 500);
}
