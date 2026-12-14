<?php
/**
 * Authentication Middleware
 * 
 * Validates session tokens and provides current user context.
 * Include this at the top of any protected API endpoint.
 * 
 * Authentication sources (in order):
 * 1. Authorization: Bearer <token> header
 * 2. X-Session-Token header
 * 3. session_token cookie (HttpOnly, Secure)
 * 
 * Session types checked:
 * - user_sessions (doctor/staff/admin users)
 * - patient_sessions (patient portal users)
 * - admin_sessions (content management admins)
 */

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/policy.php';

// Auto-send security headers on every request
sendSecurityHeaders();

function isCentralSessionActive(string $accountType, int $accountId, string $tokenHash): bool {
    try {
        $db = Database::getInstance();
        $stmt = $db->prepare('
            SELECT 1 FROM auth_sessions
            WHERE account_type = :account_type
              AND account_id = :account_id
              AND token_hash = :token_hash
              AND revoked_at IS NULL
              AND expires_at > NOW()
            LIMIT 1
        ');
        $stmt->execute([
            ':account_type' => $accountType,
            ':account_id' => $accountId,
            ':token_hash' => $tokenHash,
        ]);
        $found = (bool) $stmt->fetchColumn();
        if (!$found) {
            // Before migration/backfill, preserve compatibility with legacy rows.
            $tableCheck = $db->prepare(
                'SELECT COUNT(*) FROM information_schema.TABLES
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = \'auth_sessions\''
            );
            $tableCheck->execute();
            if ((int) $tableCheck->fetchColumn() === 0) return true;
        }
        return $found;
    } catch (\Throwable $e) {
        return true;
    }
}

/**
 * Get the authenticated user/session info from the session token.
 * Checks user_sessions, patient_sessions, and admin_sessions.
 * Returns array with 'user_type' to distinguish session type, or null.
 */
function getAuthUser(): ?array {
    $token = getBearerToken();
    if (!$token) return null;
    $tokenHash = hash('sha256', $token);
    
    try {
        $db = Database::getInstance();
        
        // 1. Check user_sessions (doctor/staff/admin)
        $stmt = $db->prepare('
            SELECT u.*, s.token, s.expires_at, \'user\' AS session_type
            FROM user_sessions s 
            JOIN users u ON s.user_id = u.id 
            WHERE (s.token = :token OR s.token_hash = :token_hash)
              AND s.expires_at > NOW() 
              AND u.is_active = 1
            LIMIT 1
        ');
        $stmt->execute([':token' => $token, ':token_hash' => $tokenHash]);
        $user = $stmt->fetch();
        
        if ($user && isCentralSessionActive('user', (int) $user['id'], $tokenHash)) {
            // Update last activity
            $updateStmt = $db->prepare('UPDATE user_sessions SET last_activity = NOW() WHERE token = :token');
            $updateStmt->execute([':token' => $token]);
            try {
                $db->prepare('UPDATE auth_sessions SET last_activity = NOW() WHERE token_hash = :token_hash')
                    ->execute([':token_hash' => $tokenHash]);
            } catch (\Throwable $e) {}
            return sanitizeAuthUser($user);
        }
        
        // 2. Check patient_sessions
        $stmt = $db->prepare('
            SELECT pl.*, p.full_name, p.name_bn, p.gender, p.date_of_birth, 
                   p.register_number, p.photo_url, p.id AS patient_id,
                   s.token, s.expires_at, \'patient\' AS session_type
            FROM patient_sessions s 
            JOIN patient_login pl ON s.patient_login_id = pl.id
            JOIN patients p ON pl.patient_id = p.id
            WHERE (s.token = :token OR s.token_hash = :token_hash)
              AND s.expires_at > NOW() 
              AND pl.status = \'approved\'
            LIMIT 1
        ');
        $stmt->execute([':token' => $token, ':token_hash' => $tokenHash]);
        $patient = $stmt->fetch();
        
        if ($patient && isCentralSessionActive('patient', (int) $patient['id'], $tokenHash)) {
            // Update last activity
            $updateStmt = $db->prepare('UPDATE patient_sessions SET last_activity = NOW() WHERE token = :token');
            $updateStmt->execute([':token' => $token]);
            try {
                $db->prepare('UPDATE auth_sessions SET last_activity = NOW() WHERE token_hash = :token_hash')
                    ->execute([':token_hash' => $tokenHash]);
            } catch (\Throwable $e) {}
            // Add a role field for compatibility with requireRole/requirePermission
            $patient['role'] = 'patient';
            return sanitizeAuthUser($patient);
        }
        
        // 3. Check admin_sessions (content management)
        $stmt = $db->prepare('
            SELECT a.*, s.token, s.expires_at, \'admin_content\' AS session_type,
                   \'admin_account\' AS rbac_account_type,
                   (
                       SELECT r.slug
                       FROM admin_account_roles ar
                       JOIN admin_roles r ON r.id = ar.role_id AND r.is_active = 1
                       WHERE ar.account_type = \'admin_account\' AND ar.account_id = a.id
                       ORDER BY CASE r.slug WHEN \'super_admin\' THEN 0 WHEN \'system_admin\' THEN 1 ELSE 2 END
                       LIMIT 1
                   ) AS account_role
            FROM admin_sessions s 
            JOIN admin_accounts a ON s.admin_id = a.id 
            WHERE (s.token = :token OR s.token_hash = :token_hash)
              AND s.expires_at > NOW() 
              AND a.is_active = 1
              AND a.approval_status = \'approved\'
            LIMIT 1
        ');
        $stmt->execute([':token' => $token, ':token_hash' => $tokenHash]);
        $admin = $stmt->fetch();
        
        $validAdminRoles = [
            'super_admin',
            'system_admin',
            'admin',
            'administrator',
            'content_admin',
            'appointment_admin',
            'finance_admin',
            'medical_education_admin',
        ];
        if ($admin
            && is_string($admin['account_role'] ?? null)
            && in_array($admin['account_role'], $validAdminRoles, true)
            && isCentralSessionActive('admin_content', (int) $admin['id'], $tokenHash)) {
            // Update last activity
            $updateStmt = $db->prepare('UPDATE admin_sessions SET last_activity = NOW() WHERE token = :token');
            $updateStmt->execute([':token' => $token]);
            try {
                $db->prepare('UPDATE auth_sessions SET last_activity = NOW() WHERE token_hash = :token_hash')
                    ->execute([':token_hash' => $tokenHash]);
            } catch (\Throwable $e) {}
            $admin['role'] = $admin['account_role'];
            unset($admin['account_role']);
            return sanitizeAuthUser($admin);
        }
        
        return null;
    } catch (\Throwable $e) {
        error_log('Auth middleware error: ' . $e->getMessage());
        errorResponse('Unable to verify authentication at this time.', 500);
    }
}

function sanitizeAuthUser(array $user): array {
    unset($user['password_hash'], $user['token'], $user['expires_at']);
    return $user;
}

/**
 * Require authentication. Sends 401 if not authenticated.
 */
function requireAuth(): array {
    $user = getAuthUser();
    if (!$user) {
        errorResponse('Authentication required. Please log in.', 401);
    }
    authorizeApiEndpoint($user);
    requireCsrfToken();
    return $user;
}

/**
 * Require specific role(s). Sends 403 if not authorized.
 */
function requireRole(array $allowedRoles): array {
    $user = requireAuth();
    
    if (!in_array($user['role'], $allowedRoles, true)) {
        errorResponse('Access denied. Insufficient permissions.', 403, [
            'required_roles' => $allowedRoles,
            'your_role' => $user['role'],
        ]);
    }
    
    return $user;
}

/**
 * Require admin role (users table admin).
 */
function requireAdmin(): array {
    return requireRole(['admin', 'super_admin', 'system_admin', 'administrator']);
}

/**
 * Check if user has a specific permission based on role.
 */
function hasPermission(array $user, string $permission): bool {
    if (!isSessionRoleConsistent($user)) {
        return false;
    }
    $permissionAliases = [
        'patient.view' => 'view_patients',
        'patient.create' => 'register_patient',
        'patient.edit' => 'manage_patient_records',
        'patient.archive' => 'delete_data',
        'appointment.view' => 'view_appointments',
        'appointment.create' => 'manage_appointments',
        'appointment.edit' => 'manage_appointments',
        'appointment.cancel' => 'manage_appointments',
        'appointment.assign_doctor' => 'manage_appointments',
        'clinical_record.view' => 'view_patients',
        'clinical_record.create' => 'create_visit',
        'clinical_record.edit' => 'edit_visit',
        'prescription.create' => 'create_prescription',
        'prescription.edit' => 'edit_prescription',
        'prescription.finalize' => 'finalize_diagnosis',
        'prescription.approve' => 'approve_prescription',
        'prescription.issue' => 'issue_prescription',
        'prescription.amend' => 'amend_prescription',
        'prescription.cancel' => 'cancel_prescription',
        'investigation.create' => 'order_investigations',
        'investigation.verify' => 'verify_investigation_results',
        'admission.create' => 'admit_patient',
        'admission.discharge' => 'discharge_patient',
        'payment.collect' => 'process_payments',
        'payment.refund' => 'process_refunds',
        'staff.manage' => 'manage_users',
        'user.manage' => 'manage_users',
        'role.manage' => 'manage_permissions',
        'audit.view' => 'view_audit_logs',
        'settings.manage' => 'manage_settings',
    ];
    $permission = $permissionAliases[$permission] ?? $permission;
    if ($permission === 'manage_announcements' && ($user['role'] ?? '') === 'super_admin') {
        return false;
    }

    try {
        $db = Database::getInstance();
        $accountType = (string) ($user['rbac_account_type'] ?? (
            ($user['session_type'] ?? '') === 'admin_content' ? 'admin_account' : 'user'
        ));
        $accountId = (int) ($user['id'] ?? 0);
        $permissionStmt = $db->prepare(
            'SELECT id FROM admin_permissions WHERE key_name=:key_name AND is_active=1'
        );
        $permissionStmt->execute([':key_name'=>$permission]);
        $permissionId=(int)$permissionStmt->fetchColumn();
        $isSuperAdmin = false;
        if ($accountType === 'admin_account' && ($user['role'] ?? '') === 'super_admin') {
            $superAdminRole = $db->prepare(
                'SELECT COUNT(*)
                 FROM admin_account_roles ar
                 JOIN admin_roles r ON r.id = ar.role_id
                 JOIN admin_accounts a ON a.id = ar.account_id
                 WHERE ar.account_type = \'admin_account\'
                   AND ar.account_id = :account_id
                   AND r.slug = \'super_admin\'
                   AND r.is_active = 1
                   AND a.is_active = 1
                   AND a.approval_status = \'approved\''
            );
            $superAdminRole->execute([':account_id' => $accountId]);
            $isSuperAdmin = (int) $superAdminRole->fetchColumn() === 1;
        }
        if ($permissionId > 0) {
            $override=$db->prepare(
                'SELECT effect FROM admin_permission_overrides
                 WHERE account_type=:account_type AND account_id=:account_id AND permission_id=:permission_id'
            );
            $override->execute([':account_type'=>$accountType,':account_id'=>$accountId,':permission_id'=>$permissionId]);
            $effect=$override->fetchColumn();
            if ($effect === 'deny') return false;
            if ($effect === 'allow') return true;
            if ($isSuperAdmin) return true;
            if (($user['session_type'] ?? '') === 'user') {
                $userOverride=$db->prepare(
                    'SELECT effect FROM user_permission_overrides
                     WHERE user_id=:user_id AND permission_id=:permission_id'
                );
                $userOverride->execute([':user_id'=>(int)$user['id'], ':permission_id'=>$permissionId]);
                $userEffect=$userOverride->fetchColumn();
                if ($userEffect === 'deny') return false;
                if ($userEffect === 'allow') return true;
            }
            $role=$db->prepare(
                'SELECT COUNT(*) FROM admin_account_roles ar
                 JOIN admin_role_permissions rp ON rp.role_id=ar.role_id
                 WHERE ar.account_type=:account_type AND ar.account_id=:account_id AND rp.permission_id=:permission_id'
            );
            $role->execute([':account_type'=>$accountType,':account_id'=>$accountId,':permission_id'=>$permissionId]);
            if ((int)$role->fetchColumn()>0) return true;
            if (($user['session_type'] ?? '') === 'user') {
                $userRole=$db->prepare(
                    'SELECT COUNT(*) FROM user_roles ur
                     JOIN admin_role_permissions rp ON rp.role_id=ur.role_id
                     WHERE ur.user_id=:user_id AND rp.permission_id=:permission_id'
                );
                $userRole->execute([
                    ':user_id'=>(int)$user['id'],
                    ':permission_id'=>$permissionId,
                ]);
                if ((int)$userRole->fetchColumn()>0) return true;
            }
            // Central permission is registered, so a missing database grant is a
            // denial. Only permissions absent from the central registry retain
            // temporary compatibility fallback below.
            return false;
        }
        if ($isSuperAdmin) return true;
    } catch (Throwable $e) {
        // Central tables may not be migrated yet; keep existing compatibility permissions.
    }

    // Role-based permissions
    $permissions = [
        'admin' => [
            'manage_users', 'manage_settings', 'manage_navigation', 'view_all_patients',
            'staff.manage_profiles', 'manage_staff_leave',
            'view_audit_logs', 'view_clinical_audit', 'view_financial_audit',
            'view_staff_security_audit', 'view_authentication_audit', 'export_audit_logs',
            'manage_audit',
            'view_all_finances', 'manage_beds', 'view_audit_logs',
            'export_data', 'delete_data', 'manage_patient_accounts',
            'manage_patient_records', 'manage_homepage_content',
            'manage_hero_section',
            'create_referral',
            'create_visit', 'edit_visit', 'record_vitals',
            'order_investigations', 'view_results', 'view_prescriptions',
            'create_prescription', 'edit_prescription', 'view_appointments',
            'manage_appointments', 'process_payments', 'view_finances',
            'manage_finances', 'view_admissions', 'admit_patient',
            'allocate_payments', 'request_refunds', 'approve_refunds',
            'process_refunds', 'cancel_invoices', 'write_off_invoices',
            'manage_financial_configuration', 'view_financial_reports',
            'view_other_payments', 'create_other_payment', 'manage_other_payment_categories',
            'receive_patient_advance', 'view_patient_advance', 'allocate_advance', 'print_receipts',
            'view_total_income', 'view_financial_reports', 'view_provider_income',
            'view_department_income', 'view_outstanding_balances', 'export_financial_reports',
            'discharge_patient', 'view_vitals', 'verify_vitals',
            'view_beds', 'view_staff_directory', 'manage_staff_schedule',
            'complete_investigations', 'update_investigation_results',
            'view_appointment_payment', 'view_appointment_fee', 'manage_appointment_fee',
            'create_appointment_invoice', 'record_appointment_payment', 'apply_appointment_advance',
            'view_procedure_catalogue', 'manage_procedure_catalogue', 'view_procedure_orders',
            'create_procedure_order', 'update_procedure_clinical_status', 'view_procedure_fees',
            'create_procedure_invoice', 'collect_procedure_payment', 'apply_procedure_advance',
            'print_procedure_receipt', 'cancel_procedure_order',
            'apply_procedure_discount',
            'view_investigation_catalogue', 'manage_investigation_catalogue',
            'view_investigation_orders', 'view_investigation_results',
            'create_investigation_invoice', 'collect_investigation_payment',
            'apply_investigation_discount', 'print_investigation_receipt',
            'manage_footer',
            'manage_doctor_cvs',
            'view_doctor_profiles',
            'create_doctor_profiles',
            'edit_doctor_profiles',
            'publish_doctor_profiles',
            'manage_doctor_cvs',
            'manage_doctor_profile_media',
            'archive_doctor_profiles',
            'delete_doctor_profiles',
            'manage_doctor_featured_order',
            'view_testimonials',
            'create_testimonials',
            'edit_testimonials',
            'review_testimonials',
            'publish_testimonials',
            'archive_testimonials',
            'delete_testimonials',
            'permanently_delete_testimonials',
            'staff.view','staff.view_all','staff.create','staff.update','staff.approve','staff.reject',
            'staff.suspend','staff.deactivate','staff.delete','staff.assign_role','staff.manage_permissions',
        ],
        'admin_content' => [
            'manage_homepage_content',
            'manage_footer',
            'view_doctor_profiles',
            'edit_doctor_profiles',
            'view_testimonials',
            'create_testimonials',
            'edit_testimonials',
            'review_testimonials',
            'publish_testimonials',
            'archive_testimonials',
            'delete_testimonials',
        ],
        'consultant_doctor' => [
            'view_assigned_patients', 'view_all_patients',
            'manage_patient_records',
            'create_prescription', 'edit_prescription',
            'submit_prescription', 'approve_prescription', 'issue_prescription',
            'amend_prescription', 'cancel_prescription',
            'view_appointments', 'manage_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'finalize_diagnosis', 'admit_patient', 'discharge_patient',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_beds', 'view_staff_directory', 'complete_investigations',
            'update_investigation_results',
            'view_investigation_catalogue', 'order_investigations',
            'view_investigation_orders', 'view_investigation_results',
            'enter_investigation_results', 'verify_investigation_results',
            'release_investigation_results', 'cancel_investigation_orders',
            'collect_investigation_samples',
        ],
        'medical_officer' => [
            'view_assigned_patients', 'view_all_patients',
            'manage_patient_records',
            'create_prescription', 'edit_prescription',
            'issue_prescription', 'amend_prescription', 'cancel_prescription',
            'view_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'verify_vitals',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_staff_directory', 'complete_investigations',
        ],
        'assistant_registrar' => [
            'view_assigned_patients',
            'manage_patient_records',
            'register_patient',
            'create_prescription', 'edit_prescription',
            'issue_prescription', 'amend_prescription', 'cancel_prescription',
            'view_appointments',
            'create_visit',
            'order_investigations', 'view_results',
            'verify_vitals',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'admit_patient',
            'view_staff_directory', 'complete_investigations',
        ],
        'registrar' => [
            'view_assigned_patients',
            'manage_patient_records',
            'register_patient',
            'create_prescription', 'edit_prescription',
            'issue_prescription', 'amend_prescription', 'cancel_prescription',
            'view_appointments', 'manage_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'verify_vitals',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_beds', 'view_staff_directory', 'complete_investigations',
            'admit_patient', 'discharge_patient', 'manage_beds',
        ],
        'assistant_professor' => [
            'view_assigned_patients', 'view_all_patients',
            'manage_patient_records',
            'create_prescription', 'edit_prescription',
            'submit_prescription', 'approve_prescription', 'issue_prescription',
            'amend_prescription', 'cancel_prescription',
            'view_appointments', 'manage_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'finalize_diagnosis', 'admit_patient', 'discharge_patient',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_beds', 'view_staff_directory', 'complete_investigations',
            'update_investigation_results',
        ],
        'associate_professor' => [
            'view_assigned_patients', 'view_all_patients',
            'manage_patient_records',
            'create_prescription', 'edit_prescription',
            'submit_prescription', 'approve_prescription', 'issue_prescription',
            'amend_prescription', 'cancel_prescription',
            'view_appointments', 'manage_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'finalize_diagnosis', 'admit_patient', 'discharge_patient',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_beds', 'view_staff_directory', 'complete_investigations',
            'update_investigation_results',
        ],
        'professor' => [
            'view_assigned_patients', 'view_all_patients',
            'manage_patient_records',
            'create_prescription', 'edit_prescription',
            'submit_prescription', 'approve_prescription', 'issue_prescription',
            'amend_prescription', 'cancel_prescription',
            'view_appointments', 'manage_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'finalize_diagnosis', 'admit_patient', 'discharge_patient',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_beds', 'view_staff_directory', 'complete_investigations',
            'update_investigation_results',
        ],
        'intern_doctor' => [
            'view_assigned_patients',
            'create_prescription',
            'edit_prescription', 'submit_prescription',
            'view_appointments',
            'create_visit',
            'record_vitals',
            'view_results',
            'view_prescriptions', 'view_vitals', 'view_staff_directory',
        ],
        'nurse' => [
            'view_assigned_patients',
            'view_appointments',
            'record_vitals',
            'administer_medication',
            'view_prescriptions',
            'record_mar',
            'create_handover',
            'view_vitals', 'view_staff_directory',
            'collect_investigation_samples', 'view_investigation_orders',
        ],
        'staff' => [
            'view_patients',
            'register_patient',
            'manage_patient_accounts',
            'view_appointments',
            'manage_appointments',
            'process_payments',
            'allocate_payments', 'view_finances', 'view_all_finances',
            'view_other_payments', 'create_other_payment', 'receive_patient_advance', 'view_patient_advance',
            'view_finances',
            'view_admissions', 'view_beds', 'manage_beds',
            'view_staff_directory', 'manage_staff_schedule',
            'view_investigation_catalogue', 'view_investigation_orders',
            'order_investigations', 'cancel_investigation_orders',
            'collect_investigation_samples', 'process_payments',
            'view_appointment_payment', 'view_appointment_fee',
            'create_appointment_invoice', 'record_appointment_payment',
            'apply_appointment_advance',
            'view_procedure_catalogue', 'view_procedure_orders', 'view_procedure_fees',
            'create_procedure_invoice', 'collect_procedure_payment',
            'apply_procedure_advance', 'print_procedure_receipt',
            'apply_procedure_discount',
            'create_investigation_invoice', 'collect_investigation_payment',
            'apply_investigation_discount',
        ],
        'reception' => [
            'view_patients',
            'register_patient',
            'manage_patient_accounts',
            'view_appointments',
            'manage_appointments',
            'process_payments',
            'view_finances', 'view_admissions', 'view_beds',
            'view_staff_directory', 'manage_staff_schedule',
            'view_investigation_catalogue', 'view_investigation_orders',
            'order_investigations', 'cancel_investigation_orders',
            'collect_investigation_samples', 'process_payments',
            'view_other_payments', 'create_other_payment', 'receive_patient_advance', 'view_patient_advance',
            'view_procedure_catalogue', 'view_procedure_orders', 'view_procedure_fees',
            'create_procedure_invoice', 'collect_procedure_payment',
            'apply_procedure_advance', 'print_procedure_receipt',
            'apply_procedure_discount',
            'create_investigation_invoice', 'collect_investigation_payment',
            'view_appointment_payment', 'view_appointment_fee',
            'create_appointment_invoice', 'record_appointment_payment',
            'apply_appointment_advance',
        ],
        'doctor' => [
            'view_assigned_patients', 'view_all_patients',
            'manage_patient_records',
            'create_prescription', 'edit_prescription',
            'view_appointments', 'manage_appointments',
            'create_visit', 'edit_visit',
            'order_investigations', 'view_results',
            'finalize_diagnosis',
            'view_prescriptions', 'view_admissions', 'view_vitals',
            'view_beds', 'view_staff_directory', 'complete_investigations',
            'update_investigation_results',
            'view_investigation_catalogue', 'view_investigation_orders',
            'view_investigation_results', 'enter_investigation_results',
            'verify_investigation_results', 'release_investigation_results',
            'cancel_investigation_orders',
            'create_referral',
            'view_appointment_payment', 'view_appointment_fee',
            'view_procedure_catalogue', 'view_procedure_orders',
            'create_procedure_order', 'update_procedure_clinical_status',
        ],
        'patient' => [
            'view_appointments', 'view_admissions', 'view_prescriptions',
            'view_vitals', 'view_results', 'view_investigation_results',
            'view_procedure_orders',
        ],
    ];
    
    return in_array($permission, $permissions[$user['role']] ?? []);
}

function requirePatientReadScope(array $user, int $patientId, string $permission): void {
    if (($user['session_type'] ?? '') === 'patient') {
        requirePatientScope($user, $patientId);
        return;
    }
    requirePatientScope($user, $patientId, $permission);
}

/** Enforce patient ownership or clinician assignment before accessing a record. */
function requirePatientScope(array $user, int $patientId, ?string $permission = null): void {
    if ($patientId < 1) {
        errorResponse('Patient ID is required.', 400);
    }

    if (($user['session_type'] ?? '') === 'patient') {
        if ($permission !== null || (int) ($user['patient_id'] ?? 0) !== $patientId) {
            errorResponse('Access denied. You cannot access this patient record.', 403);
        }
        return;
    }

    if ($permission !== null && !hasPermission($user, $permission)) {
        errorResponse('Access denied. You do not have permission for this patient operation.', 403);
    }

    if (hasPermission($user, 'view_all_patients') || hasPermission($user, 'view_patients')) {
        return;
    }

    if (!hasPermission($user, 'view_assigned_patients')) {
        errorResponse('Access denied. You cannot access patient records.', 403);
    }

    $db = Database::getInstance();
    $assignment = $db->prepare(
        'SELECT 1 FROM patient_consultants
         WHERE patient_id = :patient_id AND consultant_id = :user_id AND is_active = 1 LIMIT 1'
    );
    $assignment->execute([':patient_id' => $patientId, ':user_id' => (int) $user['id']]);
    if (!$assignment->fetchColumn()) {
        errorResponse('Access denied. This patient is not assigned to you.', 403);
    }
}

/** Build a patient filter for list endpoints that support all-record views. */
function patientScopeFilter(array $user, array &$params, string $patientColumn): ?string {
    if (($user['session_type'] ?? '') === 'patient') {
        $patientId = (int) ($user['patient_id'] ?? 0);
        if ($patientId < 1) {
            errorResponse('Patient account is not available for this session.', 403);
        }
        $params[':session_patient_id'] = $patientId;
        return $patientColumn . ' = :session_patient_id';
    }

    if (hasPermission($user, 'view_all_patients') || hasPermission($user, 'view_patients')) {
        return null;
    }
    if (!hasPermission($user, 'view_assigned_patients')) {
        errorResponse('Access denied. You cannot view patient records.', 403);
    }

    $params[':session_user_id'] = (int) $user['id'];
    return 'EXISTS (SELECT 1 FROM patient_consultants pc_scope
        WHERE pc_scope.patient_id = ' . $patientColumn . '
          AND pc_scope.consultant_id = :session_user_id AND pc_scope.is_active = 1)';
}

/**
 * Require a specific permission.
 */
function requirePermission(string $permission): array {
    $user = requireAuth();
    if (!hasPermission($user, $permission)) {
        errorResponse('Access denied. You do not have the "' . $permission . '" permission.', 403);
    }
    return $user;
}

/**
 * Get Bearer token from Authorization header, custom header, or secure cookie.
 * NEVER accepts tokens from URL parameters ($_GET).
 */
function getBearerToken(): ?string {
    // 1. Check Authorization: Bearer header
    $headers = '';
    
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $headers = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $headers = $requestHeaders['Authorization'] ?? $requestHeaders['authorization'] ?? '';
    }
    
    if (!empty($headers)) {
        if (preg_match('/Bearer\s(\S+)/', $headers, $matches)) {
            return $matches[1];
        }
    }
    
    // 2. Check X-Session-Token custom header
    $sessionHeader = $_SERVER['HTTP_X_SESSION_TOKEN'] ?? '';
    if (!empty($sessionHeader)) {
        return $sessionHeader;
    }
    
    // 3. Check secure HttpOnly cookie
    if (isset($_COOKIE['session_token']) && !empty($_COOKIE['session_token'])) {
        return $_COOKIE['session_token'];
    }
    
    return null;
}

/**
 * Create a new session for a user.
 */
function createSession(int $userId): string {
    $db = Database::getInstance();
    
    // Generate secure token (no refresh_token - using rotation via re-auth instead)
    $token = bin2hex(random_bytes(64));
    $tokenHash = hash('sha256', $token);
    $expiresAt = date('Y-m-d H:i:s', time() + SESSION_LIFETIME);
    
    $stmt = $db->prepare('
        INSERT INTO user_sessions (user_id, token, token_hash, ip_address, user_agent, expires_at)
        VALUES (:user_id, :token, :token_hash, :ip_address, :user_agent, :expires_at)
    ');
    $stmt->execute([
        ':user_id' => $userId,
        ':token' => $tokenHash,
        ':token_hash' => $tokenHash,
        ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
        ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null,
        ':expires_at' => $expiresAt,
    ]);
    try {
        $db->prepare('
            INSERT INTO auth_sessions
                (account_type, account_id, token_hash, ip_address, user_agent, expires_at, last_activity)
            VALUES
                (\'user\', :account_id, :token_hash, :ip_address, :user_agent, :expires_at, NOW())
        ')->execute([
            ':account_id' => $userId,
            ':token_hash' => $tokenHash,
            ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
            ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null,
            ':expires_at' => $expiresAt,
        ]);
    } catch (\Throwable $e) {
        authErrorNotice('session.central', 'Central session table is not yet migrated.');
    }
    
    return $token;
}

function createPatientSession(int $patientLoginId): string {
    $db = Database::getInstance();
    $token = bin2hex(random_bytes(64));
    $tokenHash = hash('sha256', $token);
    $expiresAt = date('Y-m-d H:i:s', time() + SESSION_LIFETIME);

    $db->prepare('
        INSERT INTO patient_sessions
            (patient_login_id, token, token_hash, ip_address, user_agent, expires_at)
        VALUES
            (:account_id, :token_hash, :token_hash, :ip_address, :user_agent, :expires_at)
    ')->execute([
        ':account_id' => $patientLoginId,
        ':token_hash' => $tokenHash,
        ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
        ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null,
        ':expires_at' => $expiresAt,
    ]);
    try {
        $db->prepare('
            INSERT INTO auth_sessions
                (account_type, account_id, token_hash, ip_address, user_agent, expires_at, last_activity)
            VALUES
                (\'patient\', :account_id, :token_hash, :ip_address, :user_agent, :expires_at, NOW())
        ')->execute([
            ':account_id' => $patientLoginId,
            ':token_hash' => $tokenHash,
            ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
            ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null,
            ':expires_at' => $expiresAt,
        ]);
    } catch (\Throwable $e) {
        authErrorNotice('session.central', 'Central session table is not yet migrated.');
    }
    return $token;
}

/**
 * Create a new admin session for content management.
 */
function createAdminSession(int $adminId): string {
    $db = Database::getInstance();
    
    $token = bin2hex(random_bytes(64));
    $tokenHash = hash('sha256', $token);
    $expiresAt = date('Y-m-d H:i:s', time() + SESSION_LIFETIME);
    
    $stmt = $db->prepare('
        INSERT INTO admin_sessions (admin_id, token, token_hash, ip_address, user_agent, expires_at)
        VALUES (:admin_id, :token, :token_hash, :ip_address, :user_agent, :expires_at)
    ');
    $stmt->execute([
        ':admin_id' => $adminId,
        ':token' => $tokenHash,
        ':token_hash' => $tokenHash,
        ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
        ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null,
        ':expires_at' => $expiresAt,
    ]);
    try {
        $db->prepare('
            INSERT INTO auth_sessions
                (account_type, account_id, token_hash, ip_address, user_agent, expires_at, last_activity)
            VALUES
                (\'admin_content\', :account_id, :token_hash, :ip_address, :user_agent, :expires_at, NOW())
        ')->execute([
            ':account_id' => $adminId,
            ':token_hash' => $tokenHash,
            ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? null,
            ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? null,
            ':expires_at' => $expiresAt,
        ]);
    } catch (\Throwable $e) {
        authErrorNotice('session.central', 'Central session table is not yet migrated.');
    }
    
    return $token;
}

/**
 * Destroy a session (logout) - handles all session types.
 */
function destroySession(string $token): void {
    $db = Database::getInstance();
    $tokenHash = hash('sha256', $token);

    foreach (['user_sessions', 'patient_sessions', 'admin_sessions'] as $table) {
        $stmt = $db->prepare(
            "DELETE FROM {$table}
             WHERE token = :token
                OR token_hash = :token_hash"
        );
        $stmt->execute([
            ':token' => $token,
            ':token_hash' => $tokenHash,
        ]);
    }
    try {
            $db->prepare('
                UPDATE auth_sessions
                SET revoked_at = NOW()
                WHERE token_hash = :token_hash AND revoked_at IS NULL
            ')->execute([':token_hash' => $tokenHash]);
    } catch (\Throwable $e) {
            authErrorNotice('session.central', 'Could not revoke central session registry row.');
    }
    
    // Also clear the session cookie
    if (isset($_COOKIE['session_token'])) {
        setcookie('session_token', '', [
            'expires' => 1,
            'path' => '/',
            'domain' => '',
            'secure' => isSecureCookieRequest(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        unset($_COOKIE['session_token']);
    }
}

/**
 * Clean up expired sessions from all session tables.
 */
function cleanupExpiredSessions(): void {
    try {
        $db = Database::getInstance();
        
        // Clean user_sessions
        $stmt = $db->query('SELECT user_id FROM user_sessions WHERE expires_at < NOW()');
        $expired = $stmt->fetchAll();
        foreach ($expired as $session) {
            logAudit($session['user_id'], null, 'session_expired', 'session', $session['user_id']);
        }
        $db->query('DELETE FROM user_sessions WHERE expires_at < NOW()');
        
        // Clean patient_sessions
        $db->query('DELETE FROM patient_sessions WHERE expires_at < NOW()');
        
        // Clean admin_sessions
        $db->query('DELETE FROM admin_sessions WHERE expires_at < NOW()');
    } catch (\Exception $e) {
        error_log('Session cleanup error: ' . $e->getMessage());
    }
}

/**
 * Generate and store a CSRF token in the session.
 */
function generateCsrfToken(): string {
    if (session_status() === PHP_SESSION_NONE) {
        startAuthSession();
    }
    if (session_status() !== PHP_SESSION_ACTIVE) return '';
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string) $_SESSION['csrf_token'];
}

/**
 * Return the stable CSRF token bound to the current PHP session.
 */
function getCsrfToken(): string {
    $token = generateCsrfToken();
    if ($token === '') {
        errorResponse('Unable to initialize a CSRF-protected session.', 500);
    }
    return $token;
}

/**
 * Validate a CSRF token against the session token.
 */
function validateCsrfToken(string $token): bool {
    if (session_status() === PHP_SESSION_NONE) {
        startAuthSession();
    }
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return false;
    }
    $sessionToken = $_SESSION['csrf_token'] ?? '';
    return !empty($sessionToken) && hash_equals($sessionToken, $token);
}

/**
 * Require a valid CSRF token for state-changing requests.
 * Always validates for POST, PUT, PATCH, DELETE methods.
 */
function requireCsrfToken(): void {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    
    // Only enforce on state-changing methods
    if (!in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'])) {
        return;
    }

    if (session_status() !== PHP_SESSION_ACTIVE
        && (startAuthSession() === '' || session_status() !== PHP_SESSION_ACTIVE)) {
        errorResponse('Unable to initialize a CSRF-protected session.', 500);
    }
    
    $token = '';
    
    // Check X-CSRF-Token header first
    if (isset($_SERVER['HTTP_X_CSRF_TOKEN'])) {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'];
    }
    
    // Fall back to POST field
    if (empty($token) && isset($_POST['csrf_token'])) {
        $token = $_POST['csrf_token'];
    }
    
    if (empty($token) || !validateCsrfToken($token)) {
        errorResponse('CSRF token validation failed. Please refresh and try again.', 403);
    }
    
}

/**
 * Send security headers to protect against common attacks.
 */
function sendSecurityHeaders(): void {
    // Prevent double-encoding if called multiple times
    if (headers_sent()) return;
    
    // Prevent MIME-type sniffing
    header('X-Content-Type-Options: nosniff');
    
    // Prevent clickjacking
    header('X-Frame-Options: DENY');
    
    // Referrer policy
    header('Referrer-Policy: strict-origin-when-cross-origin');
    
    // Permissions policy
    header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
    
    // Content Security Policy
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https: https://maps.gstatic.com https://maps.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https:; frame-src 'self' https://maps.google.com https://www.google.com https://www.youtube-nocookie.com; media-src 'self' data: blob:; worker-src 'self' blob:;");
    
    // HSTS (6 months) - only over HTTPS
    if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
        header('Strict-Transport-Security: max-age=15768000; includeSubDomains');
    }
}

/**
 * Deactivate all sessions for a given user (e.g., after password change).
 */
function deactivateUserSessions(int $userId): void {
    try {
        $db = Database::getInstance();
        $stmt = $db->prepare('DELETE FROM user_sessions WHERE user_id = :user_id');
        $stmt->execute([':user_id' => $userId]);
        $db->prepare('
            UPDATE auth_sessions
            SET revoked_at = NOW()
            WHERE account_type = \'user\' AND account_id = :account_id AND revoked_at IS NULL
        ')->execute([':account_id' => $userId]);
    } catch (\Exception $e) {
        error_log('Deactivate sessions error: ' . $e->getMessage());
    }
}

function revokeAllSessionsForAuthenticatedUser(array $user): int {
    $db = Database::getInstance();
    $sessionType = (string) ($user['session_type'] ?? '');

    if ($sessionType === 'patient') {
        $patientLoginId = (int) ($user['id'] ?? 0);
        $stmt = $db->prepare('DELETE FROM patient_sessions WHERE patient_login_id = :account_id');
        $stmt->execute([':account_id' => $patientLoginId]);
        $revokedLegacy = (int) $stmt->rowCount();
        $accountType = 'patient';
    } elseif ($sessionType === 'admin_content') {
        $adminId = (int) ($user['id'] ?? 0);
        $stmt = $db->prepare('DELETE FROM admin_sessions WHERE admin_id = :account_id');
        $stmt->execute([':account_id' => $adminId]);
        $revokedLegacy = (int) $stmt->rowCount();
        $accountType = 'admin_content';
    } else {
        $userId = (int) ($user['id'] ?? 0);
        $stmt = $db->prepare('DELETE FROM user_sessions WHERE user_id = :account_id');
        $stmt->execute([':account_id' => $userId]);
        $revokedLegacy = (int) $stmt->rowCount();
        $accountType = 'user';
    }

    $central = $db->prepare('
        UPDATE auth_sessions
        SET revoked_at = NOW()
        WHERE account_type = :account_type
          AND account_id = :account_id
          AND revoked_at IS NULL
    ');
    $central->execute([
        ':account_type' => $accountType,
        ':account_id' => (int) ($sessionType === 'patient'
            ? ($user['id'] ?? 0)
            : ($user['id'] ?? 0)),
    ]);
    $revokedCentral = (int) $central->rowCount();
    return max($revokedLegacy, $revokedCentral);
}
