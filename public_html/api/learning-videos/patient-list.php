<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('GET');
$patient = learningVideoPatient();

try {
    $db = Database::getInstance();
    $stmt = $db->prepare(
        'SELECT r.id, r.video_id, r.personal_message, r.advice_override, r.follow_up_date, '
        . 'r.priority, r.status, r.recommended_at, r.updated_at, '
        . 'v.title, v.description, v.category, v.thumbnail_url, v.youtube_video_id, '
        . 'u.full_name AS doctor_name, '
        . 'CASE WHEN MAX(CASE WHEN a.event_type = "acknowledged" THEN 1 ELSE 0 END) = 1 THEN 1 ELSE 0 END AS acknowledged, '
        . 'CASE WHEN MAX(CASE WHEN a.event_type = "read" THEN 1 ELSE 0 END) = 1 THEN 1 ELSE 0 END AS is_read, '
        . 'CASE WHEN MAX(CASE WHEN a.event_type = "bookmarked" THEN 1 ELSE 0 END) = 1 '
        . 'AND MAX(CASE WHEN a.event_type = "unbookmarked" THEN 1 ELSE 0 END) = 0 THEN 1 ELSE 0 END AS is_bookmarked '
        . 'FROM learning_video_recommendations r '
        . 'JOIN learning_videos v ON v.id = r.video_id '
        . 'JOIN users u ON u.id = r.doctor_user_id '
        . 'LEFT JOIN learning_video_patient_activity a ON a.recommendation_id = r.id '
        . 'WHERE r.patient_id = :patient_id AND r.status = "published" '
        . 'AND r.archived_at IS NULL AND v.is_published = 1 AND v.deleted_at IS NULL '
        . 'GROUP BY r.id ORDER BY r.recommended_at DESC, r.id DESC'
    );
    $stmt->execute([':patient_id' => (int) $patient['patient_id']]);
    successResponse(['recommendations' => $stmt->fetchAll(PDO::FETCH_ASSOC)], 'Recommended videos retrieved');
} catch (Throwable $e) {
    error_log('Patient recommended videos error: ' . $e->getMessage());
    errorResponse('Could not load recommended videos.', 500);
}
