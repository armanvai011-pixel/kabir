<?php
require_once __DIR__ . '/../config_loader.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../doctor_identity.php';
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('GET');

try {
    $db = Database::getInstance();
    $profileId = (int) getParam('doctor_profile_id', 0);
    if ($profileId < 1) {
        $profileId = (int) getParam('doctorId', 0);
    }
    $profile = $profileId > 0 ? resolveDoctorProfile($db, $profileId) : null;
    if (!$profile) {
        $stmt = $db->query(
            "SELECT id FROM doctor_profiles "
            . "WHERE status='published' AND deleted_at IS NULL AND archived_at IS NULL "
            . "AND (suspended_at IS NULL) "
            . "AND (homepage_visible=1) "
            . "ORDER BY is_featured DESC, display_order ASC, name ASC LIMIT 1"
        );
        $profileId = (int) $stmt->fetchColumn();
        $profile = $profileId > 0 ? resolveDoctorProfile($db, $profileId) : null;
    }
    if (!$profile) errorResponse('No published doctor classroom is available.', 404);
    $profileId = (int) $profile['id'];

    $examsStmt = $db->prepare(
        'SELECT id,title,subject,exam_date,start_time,duration_minutes,instructions,status '
        . 'FROM classroom_exam_schedules '
        . 'WHERE doctor_profile_id=:doctor_profile_id '
        . 'AND is_published=1 AND is_public=1 '
        . 'AND status IN (\'upcoming\',\'ongoing\') '
        . 'AND exam_date>=CURDATE() '
        . 'ORDER BY exam_date ASC,start_time ASC LIMIT 20'
    );
    $examsStmt->execute([':doctor_profile_id' => $profileId]);
    $exams = $examsStmt->fetchAll(PDO::FETCH_ASSOC);

    $schedulesStmt = $db->prepare(
        'SELECT id,title,subject,topic,instructor_name,class_date,start_time,end_time,class_type,venue,description,status '
        . 'FROM classroom_class_schedules '
        . 'WHERE doctor_profile_id=:doctor_profile_id '
        . 'AND is_published=1 AND is_public=1 '
        . 'AND status IN (\'upcoming\',\'ongoing\') '
        . 'AND class_date>=CURDATE() '
        . 'ORDER BY class_date ASC,start_time ASC LIMIT 50'
    );
    $schedulesStmt->execute([':doctor_profile_id' => $profileId]);
    $schedules = $schedulesStmt->fetchAll(PDO::FETCH_ASSOC);

    $announcementsStmt = $db->prepare(
        'SELECT id,title,content,content_bn,is_pinned,created_at '
        . 'FROM classroom_announcements '
        . 'WHERE doctor_profile_id=:doctor_profile_id '
        . 'AND is_active=1 '
        . 'AND (publish_at IS NULL OR publish_at<=NOW()) '
        . 'ORDER BY is_pinned DESC,created_at DESC LIMIT 20'
    );
    $announcementsStmt->execute([':doctor_profile_id' => $profileId]);
    $announcements = $announcementsStmt->fetchAll(PDO::FETCH_ASSOC);

    successResponse([
        'doctor_profile_id' => $profileId,
        'doctor' => [
            'id' => $profileId,
            'name' => $profile['name'] ?? '',
            'name_bn' => $profile['name_bn'] ?? '',
            'slug' => $profile['slug'] ?? '',
        ],
        'exams' => $exams,
        'schedules' => $schedules,
        'announcements' => $announcements,
    ], 'Public classroom data retrieved');
} catch (Throwable $e) {
    error_log('Public classroom error: ' . $e->getMessage());
    errorResponse('Could not load public classroom.', 500);
}
