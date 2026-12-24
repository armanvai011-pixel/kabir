<?php
/**
 * Classroom Auth Signup API
 * POST /api/classroom/auth/signup
 * 
 * Creates a new classroom student account with status='pending'.
 * Admin must approve before the student can access classroom content.
 * 
 * Follows the same patterns as the existing auth/register.php
 * but for the classroom module.
 */

require_once __DIR__ . '/../../config_loader.php';
require_once __DIR__ . '/../../helpers.php';
require_once __DIR__ . '/../../auth/middleware.php';
require_once __DIR__ . '/../../doctor_identity.php';

handleCors();
requireMethod('POST');
requireCsrfToken();
checkRateLimit('classroom_signup_' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 10, 60);

$input = getJsonInput();

// Validate required fields
$missing = validateRequired($input, ['name', 'email', 'password', 'student_id', 'doctor_profile_id']);
if ($missing) {
    errorResponse('Missing required fields', 400, [
        'missing_fields' => $missing,
    ]);
}

$name = trim($input['name']);
$email = sanitizeEmail($input['email']);
$password = $input['password'];
$studentId = trim($input['student_id']);
$doctorProfileId = (int) ($input['doctor_profile_id'] ?? 0);
if ($studentId === '') {
    errorResponse('Student ID is required.', 400);
}
if (strlen($studentId) > 50) {
    errorResponse('Student ID is too long.', 422);
}

// Validate email
if (empty($email)) {
    errorResponse('Invalid email address', 400);
}

// Validate password strength
$passwordError = validatePasswordStrength($password);
if ($passwordError) {
    errorResponse($passwordError, 400);
}

// Check if email already exists in users table
$db = Database::getInstance();
$doctorProfile = resolveDoctorProfile($db, $doctorProfileId);
if (!$doctorProfile
    || (string) ($doctorProfile['status'] ?? '') !== 'published'
    || !empty($doctorProfile['suspended_at'])
    || !empty($doctorProfile['archived_at'])) {
    errorResponse('The selected doctor classroom is unavailable.', 422);
}
$stmt = $db->prepare('SELECT id, email, registration_status FROM users WHERE email = :email LIMIT 1');
$stmt->execute([':email' => $email]);
$existing = $stmt->fetch();

if ($existing) {
    if ($existing['registration_status'] === 'rejected') {
        $studentIdCheck = $db->prepare(
            'SELECT id FROM classroom_students WHERE student_id = :student_id AND user_id != :user_id LIMIT 1'
        );
        $studentIdCheck->execute([
            ':student_id' => $studentId,
            ':user_id' => (int) $existing['id'],
        ]);
        if ($studentIdCheck->fetchColumn()) {
            errorResponse('This student ID is already registered.', 409);
        }
        // Re-registration after rejection - update the record
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $updateStmt = $db->prepare('
            UPDATE users SET 
                password_hash = :password_hash,
                full_name = :full_name,
                registration_status = "pending",
                approval_status = "pending",
                actual_role = NULL,
                is_active = 0,
                approved_by = NULL,
                approved_at = NULL,
                updated_at = NOW()
            WHERE id = :id
        ');
        $updateStmt->execute([
            ':password_hash' => $passwordHash,
            ':full_name' => $name,
            ':id' => $existing['id'],
        ]);
        
        // Also update or create classroom_students record
        $stmtCheck = $db->prepare('SELECT id FROM classroom_students WHERE user_id = :user_id');
        $stmtCheck->execute([':user_id' => $existing['id']]);
        if ($stmtCheck->fetchColumn()) {
            $updateStudent = $db->prepare('
                UPDATE classroom_students SET student_id = :student_id, full_name = :full_name, requested_doctor_profile_id = :doctor_profile_id, status = "pending", approval_date = NULL, rejected_at = NULL, suspended_at = NULL WHERE user_id = :user_id
            ');
            $updateStudent->execute([
                ':student_id' => $studentId,
                ':full_name' => $name,
                ':doctor_profile_id' => $doctorProfileId,
                ':user_id' => $existing['id'],
            ]);
            $classroomStudentId = (int) $stmtCheck->fetchColumn();
        } else {
            $insertStudent = $db->prepare('
                INSERT INTO classroom_students (user_id, student_id, requested_doctor_profile_id, full_name, email, status) 
                VALUES (:user_id, :student_id, :doctor_profile_id, :full_name, :email, "pending")
            ');
            $insertStudent->execute([
                ':user_id' => $existing['id'],
                ':student_id' => $studentId,
                ':full_name' => $name,
                ':doctor_profile_id' => $doctorProfileId,
                ':email' => $email,
            ]);
            $classroomStudentId = (int) $db->lastInsertId();
        }
        $enrollmentUpsert = $db->prepare(
            "INSERT INTO classroom_enrollment_requests "
            . "(student_id,doctor_profile_id,status,is_active,requested_at) "
            . "VALUES (:student_id,:doctor_profile_id,'pending',1,NOW()) "
            . "ON DUPLICATE KEY UPDATE status='pending',is_active=1,decided_by_user_id=NULL,"
            . "decided_at=NULL,decision_reason=NULL,updated_at=NOW()"
        );
        $enrollmentUpsert->execute([
            ':student_id' => $classroomStudentId,
            ':doctor_profile_id' => $doctorProfileId,
        ]);
        
        successResponse([
            'user_id' => $existing['id'],
            'email' => $email,
            'full_name' => $name,
            'student_id' => $studentId,
            'status' => 'pending',
            'message' => 'Your account has been re-submitted for approval. Please wait for admin approval.',
        ], 'Registration updated');
    } else {
        errorResponse('This email is already registered in the system.', 409);
    }
}

// Hash password
$passwordHash = password_hash($password, PASSWORD_BCRYPT);

$studentIdCheck = $db->prepare('SELECT id FROM classroom_students WHERE student_id = :student_id LIMIT 1');
$studentIdCheck->execute([':student_id' => $studentId]);
if ($studentIdCheck->fetchColumn()) {
    errorResponse('This student ID is already registered.', 409);
}

// Insert new user into users table with pending status
$stmt = $db->prepare('
    INSERT INTO users (email, password_hash, full_name, role, actual_role, is_active, registration_status, approval_status, email_verified_at)
    VALUES (:email, :password_hash, :full_name, "student", NULL, 0, "pending", "pending", NULL)
');
$stmt->execute([
    ':email' => $email,
    ':password_hash' => $passwordHash,
    ':full_name' => $name,
]);

$userId = (int)$db->lastInsertId();

// Insert into classroom_students table
$stmtStudent = $db->prepare('
    INSERT INTO classroom_students (user_id, student_id, requested_doctor_profile_id, full_name, email, status) 
    VALUES (:user_id, :student_id, :doctor_profile_id, :full_name, :email, "pending")
');
$stmtStudent->execute([
    ':user_id' => $userId,
    ':student_id' => $studentId,
    ':doctor_profile_id' => $doctorProfileId,
    ':full_name' => $name,
    ':email' => $email,
]);
$classroomStudentId = (int) $db->lastInsertId();
$enrollmentStmt = $db->prepare(
    "INSERT INTO classroom_enrollment_requests "
    . "(student_id,doctor_profile_id,status,is_active,requested_at) "
    . "VALUES (:student_id,:doctor_profile_id,'pending',1,NOW())"
);
$enrollmentStmt->execute([
    ':student_id' => $classroomStudentId,
    ':doctor_profile_id' => $doctorProfileId,
]);

// Log audit
logAudit($userId, null, 'create', 'user', $userId, null, [
    'email' => $email, 
    'role' => 'student',
    'classroom_student_id' => $studentId,
    'registration_status' => 'pending'
]);

successResponse([
    'user_id' => $userId,
    'email' => $email,
    'full_name' => $name,
    'student_id' => $studentId,
    'role' => 'student',
    'status' => 'pending',
    'message' => 'Account created! Please wait for admin approval before logging in.',
], 'Registration successful');