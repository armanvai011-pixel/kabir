<?php
require_once __DIR__ . '/../config_loader.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';

handleCors();
requireMethod('GET');
$user = requireAuth();

try {
    $db = Database::getInstance();
    $studentStmt = $db->prepare(
        'SELECT id, student_id, full_name, name_bn, status FROM classroom_students WHERE user_id = :user_id LIMIT 1'
    );
    $studentStmt->execute([':user_id' => $user['id']]);
    $student = $studentStmt->fetch(PDO::FETCH_ASSOC);
    if (!$student || $student['status'] !== 'approved') {
        errorResponse('An approved student profile is required.', 403);
    }
    $studentRowStmt = $db->prepare(
        'SELECT cs.requested_doctor_profile_id,u.registration_status,u.approval_status,u.is_active '
        . 'FROM classroom_students cs JOIN users u ON u.id=cs.user_id '
        . 'WHERE cs.id=:student_id LIMIT 1'
    );
    $studentRowStmt->execute([':student_id'=>(int)$student['id']]);
    $studentRow=$studentRowStmt->fetch(PDO::FETCH_ASSOC);
    $profileId=(int)($studentRow['requested_doctor_profile_id']??0);
    if (!$studentRow
        || (int)$studentRow['is_active']!==1
        || $studentRow['registration_status']!== 'approved'
        || $studentRow['approval_status']!== 'approved'
        || $profileId<1) {
        errorResponse('Your student account is not fully approved.', 403);
    }
    $enrollmentStmt=$db->prepare(
        "SELECT 1 FROM classroom_enrollment_requests "
        . "WHERE student_id=:student_id AND doctor_profile_id=:doctor_profile_id "
        . "AND status='approved' AND is_active=1 LIMIT 1"
    );
    $enrollmentStmt->execute([
        ':student_id'=>(int)$student['id'],
        ':doctor_profile_id'=>$profileId,
    ]);
    if(!$enrollmentStmt->fetchColumn()) {
        errorResponse('Your classroom enrollment is pending or not approved.', 403);
    }
    $studentId = (int) $student['id'];

    $coursesStmt = $db->prepare(
        'SELECT ce.course_id AS id, c.title, c.description, c.description_bn, c.category, c.difficulty, '
        . 'c.thumbnail_url, ce.progress_percentage, ce.enrolled_at, ce.status, '
        . '(SELECT COUNT(*) FROM classroom_lessons l WHERE l.course_id=c.id AND l.is_published=1) AS lesson_count, '
        . '(SELECT COUNT(*) FROM classroom_lesson_progress lp '
        . 'JOIN classroom_enrollments ce2 ON ce2.id=lp.enrollment_id '
        . 'WHERE ce2.id=ce.id AND lp.completed=1) AS completed_lesson_count '
        . 'FROM classroom_enrollments ce JOIN classroom_courses c ON c.id=ce.course_id '
        . "WHERE ce.student_id=:student_id AND ce.status IN ('enrolled','completed') "
        . 'ORDER BY ce.last_accessed_at DESC'
    );
    $coursesStmt->execute([':student_id' => $studentId]);
    $courses = $coursesStmt->fetchAll(PDO::FETCH_ASSOC);

    $examsStmt = $db->query(
        'SELECT id,title,subject,exam_date,start_time,duration_minutes,instructions,status '
        . 'FROM classroom_exam_schedules '
        . 'WHERE is_published=1 AND is_public=1 '
        . 'ORDER BY exam_date ASC,start_time ASC LIMIT 10'
    );
    $exams = $examsStmt->fetchAll(PDO::FETCH_ASSOC);

    $announcementsStmt = $db->query(
        'SELECT id,course_id,title,content,content_bn,is_pinned,created_at '
        . 'FROM classroom_announcements WHERE is_active=1 '
        . 'ORDER BY is_pinned DESC,created_at DESC LIMIT 10'
    );
    $announcements = $announcementsStmt->fetchAll(PDO::FETCH_ASSOC);

    $quizStmt = $db->prepare(
        'SELECT qa.id AS attempt_id, qa.quiz_id, q.title, qa.score, qa.percentage, qa.passed, qa.submitted_at '
        . 'FROM classroom_quiz_attempts qa '
        . 'JOIN classroom_quizzes q ON q.id=qa.quiz_id '
        . 'WHERE qa.student_id=:student_id AND qa.submitted_at IS NOT NULL '
        . 'ORDER BY qa.submitted_at DESC LIMIT 10'
    );
    $quizStmt->execute([':student_id' => $studentId]);
    $quizResults = $quizStmt->fetchAll(PDO::FETCH_ASSOC);

    $summaryStmt = $db->prepare(
        'SELECT COUNT(*) AS total_courses, '
        . "SUM(CASE WHEN ce.status='completed' THEN 1 ELSE 0 END) AS completed_courses "
        . 'FROM classroom_enrollments ce WHERE ce.student_id=:student_id'
    );
    $summaryStmt->execute([':student_id' => $studentId]);
    $summary = $summaryStmt->fetch(PDO::FETCH_ASSOC);

    $lessonStmt = $db->prepare(
        'SELECT COUNT(*) AS completed_lessons FROM classroom_lesson_progress lp '
        . 'JOIN classroom_enrollments ce ON ce.id=lp.enrollment_id '
        . 'WHERE ce.student_id=:student_id AND lp.completed=1'
    );
    $lessonStmt->execute([':student_id' => $studentId]);
    $completedLessons = (int) $lessonStmt->fetchColumn();

    $averageStmt = $db->prepare(
        'SELECT AVG(percentage) FROM classroom_quiz_attempts '
        . 'WHERE student_id=:student_id AND submitted_at IS NOT NULL'
    );
    $averageStmt->execute([':student_id' => $studentId]);
    $quizAverage = (float) ($averageStmt->fetchColumn() ?: 0);
    $overallProgress = 0;
    if ($courses) {
        $total = 0;
        foreach ($courses as $course) $total += (float) $course['progress_percentage'];
        $overallProgress = $total / count($courses);
    }

    successResponse([
        'welcome_name' => $student['full_name'],
        'my_courses' => $courses,
        'courses_completed' => (int) ($summary['completed_courses'] ?? 0),
        'lessons_completed' => $completedLessons,
        'quiz_average' => round($quizAverage, 2),
        'overall_progress' => round($overallProgress, 2),
        'upcoming_exams' => $exams,
        'recent_announcements' => $announcements,
        'recent_quiz_results' => $quizResults,
    ], 'Student dashboard retrieved');
} catch (Throwable $e) {
    error_log('Classroom dashboard error: ' . $e->getMessage());
    errorResponse('Could not load student dashboard.', 500);
}
