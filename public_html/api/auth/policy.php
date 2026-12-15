<?php

function isSessionRoleConsistent(array $user): bool {
    $role = $user['role'] ?? '';
    $sessionType = $user['session_type'] ?? '';
    if (in_array($role, [
        'admin_content',
        'content_admin',
        'system_admin',
        'super_admin',
        'administrator',
        'appointment_admin',
        'finance_admin',
        'medical_education_admin',
    ], true)) {
        return $sessionType === 'admin_content';
    }

    if ($role === 'admin') {
        return $sessionType === 'user'
            || ($sessionType === 'admin_content' && ($user['rbac_account_type'] ?? '') === 'admin_account');
    }

    if ($role === 'patient') {
        return $sessionType === 'patient';
    }
    return $sessionType === 'user' && $role !== '';
}

function currentApiEndpoint(): string {
    $script = (string) ($_SERVER['SCRIPT_NAME'] ?? $_SERVER['PHP_SELF'] ?? '');
    $marker = '/api/';
    $position = strrpos($script, $marker);
    if ($position !== false) {
        return strtolower(substr($script, $position + strlen($marker)));
    }

    $filename = (string) ($_SERVER['SCRIPT_FILENAME'] ?? '');
    $position = strrpos($filename, DIRECTORY_SEPARATOR . 'api' . DIRECTORY_SEPARATOR);
    if ($position !== false) {
        return strtolower(str_replace(DIRECTORY_SEPARATOR, '/', substr($filename, $position + 5)));
    }
    return '';
}

function hasAnyPermission(array $user, array $permissions): bool {
    foreach ($permissions as $permission) {
        if (hasPermission($user, $permission)) {
            return true;
        }
    }
    return false;
}

function authorizeApiEndpoint(array $user): void {
    if (!isSessionRoleConsistent($user)) {
        errorResponse('Access denied. The authenticated session does not match its role.', 403);
    }

    $endpoint = currentApiEndpoint();
    $role = $user['role'];

    if ($role === 'patient'
        && $endpoint === 'patients/history.php'
        && in_array(strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')), ['GET','POST'], true)) {
        return;
    }
    if ($role === 'patient'
        && $endpoint === 'patients/submissions.php'
        && in_array(strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')), ['GET','POST'], true)) {
        return;
    }
    if ($role === 'patient'
        && $endpoint === 'advice/index.php'
        && strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')) === 'GET') {
        return;
    }
    if ($role === 'patient'
        && str_starts_with($endpoint, 'chat/')
        && in_array(strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')), ['GET','POST'], true)) {
        return;
    }

    if (in_array($role, ['admin_content', 'content_admin'], true)) {
        $allowed = [
            'auth/admin_verify.php',
            'auth/admin_password.php',
            'frontpage/save.php',
            'learning-videos/admin-list.php',
            'learning-videos/save.php',
            'learning-videos/delete.php',
            'upload/index.php',
            'doctor-profiles/admin-list.php',
            'doctor-profiles/save.php',
            'doctor-profiles/status.php',
            'doctor-profiles/link-action.php',
            'doctor-cv/admin-get.php',
            'doctor-cv/save.php',
            'doctor-cv/upload-pdf.php',
            'doctor-cv/delete-pdf.php',
            'content/about-admin.php',
            'content/clinic-page-admin.php',
        ];
        if (!in_array($endpoint, $allowed, true)) {
            errorResponse('Access denied. Content Admin is limited to approved public website content.', 403);
        }
        if ($endpoint === 'upload/index.php') {
            $subDir = (string) getParam('sub_dir', 'general');
            if (!in_array($subDir, ['frontpage', 'website', 'videos'], true)) {
                errorResponse('Access denied. This upload destination is not approved for website content.', 403);
            }
        }
    }

    $patientScopedReads = [
        'visits/list.php',
        'visits/get.php',
        'clinical/encounters-list.php',
        'clinical/notes-list.php',
        'clinical/orders-list.php',
        'clinical/observations-list.php',
        'investigations/list.php',
        'investigations/get.php',
        'procedures/payment.php',
        'patients/referrals.php',
        'patients/referral-document-download.php',
        'patient-dashboard/summary.php',
        'investigations/billing-list.php',
        'investigations/billing-details.php',
        'patients/history.php',
        'patients/timeline.php',
        'patients/submissions.php',
        'advice/index.php',
        'chat/conversations-list.php',
        'chat/conversation-create.php',
        'chat/messages-list.php',
        'chat/message-send.php',
        'chat/mark-read.php',
        'chat/unread-count.php',
    ];
    if ($role === 'patient'
        && in_array($endpoint, $patientScopedReads, true)
        && strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET')) === 'GET') {
        return;
    }

    $rules = [
        'admin/install-classroom.php' => ['system_admin'],
        'auth/approve.php' => ['manage_users'],
        'auth/pending.php' => ['manage_users'],
        'auth/reject.php' => ['manage_users'],
        'auth/reassign_role.php' => ['manage_users'],
        'auth/patients/pending.php' => ['manage_patient_accounts'],
        'auth/patients/approve.php' => ['manage_patient_accounts'],
        'auth/patients/reject.php' => ['manage_patient_accounts'],
        'staff/list.php' => ['view_staff_directory'],
        'staff/get.php' => ['view_staff_directory'],
        'staff/create.php' => ['manage_users'],
        'staff/update.php' => ['manage_users'],
        'staff/delete.php' => ['manage_users'],
        'staff/operations.php' => ['view_staff_directory', 'manage_staff_schedule', 'manage_staff_leave'],
        'staff/migrate.php' => ['manage_users', 'staff.manage_profiles'],
        'settings/list.php' => ['manage_settings'],
        'settings/save.php' => ['manage_settings'],
        'settings/save-multiple.php' => ['manage_settings'],
        'settings/get.php' => ['manage_settings'],
        'settings/migrate.php' => ['manage_settings'],
        'data/get.php' => ['manage_staff_schedule'],
        'data/save.php' => ['manage_staff_schedule'],
        'audit/list.php' => ['view_audit_logs', 'view_clinical_audit', 'view_financial_audit', 'view_staff_security_audit', 'view_authentication_audit'],
        'audit/details.php' => ['view_audit_logs', 'view_clinical_audit', 'view_financial_audit', 'view_staff_security_audit', 'view_authentication_audit'],
        'audit/migrate.php' => ['manage_audit'],
        'content/save.php' => ['manage_settings'],
        'home/save.php' => ['manage_homepage_content'],
        'frontpage/migrate.php' => ['system_admin'],
        'appointments/list.php' => ['view_appointments'],
        'appointments/get.php' => ['view_appointments'],
        'appointments/create.php' => ['manage_appointments'],
        'appointments/update.php' => ['manage_appointments'],
        'appointments/delete.php' => ['manage_appointments'],
        'appointments/payment.php' => ['view_appointment_payment', 'view_appointment_fee', 'manage_appointment_fee', 'create_appointment_invoice', 'record_appointment_payment', 'apply_appointment_advance'],
        'appointments/payment-migrate.php' => ['manage_appointment_fee'],
        'procedures/payment.php' => ['view_procedure_catalogue','manage_procedure_catalogue','view_procedure_orders','create_procedure_order','update_procedure_clinical_status','view_procedure_fees','create_procedure_invoice','collect_procedure_payment','apply_procedure_advance','print_procedure_receipt','cancel_procedure_order','apply_procedure_discount'],
        'procedures/migrate.php' => ['manage_procedure_catalogue'],
        'admissions/list.php' => ['view_admissions'],
        'admissions/create.php' => ['admit_patient'],
        'admissions/discharge.php' => ['discharge_patient'],
        'admissions/discharge-summary.php' => ['discharge_patient', 'view_admissions'],
        'prescriptions/list.php' => ['view_prescriptions'],
        'prescriptions/get.php' => ['view_prescriptions'],
        'prescriptions/create.php' => ['create_prescription'],
        'prescriptions/update.php' => ['edit_prescription'],
        'prescriptions/delete.php' => ['edit_prescription'],
        'prescriptions/action.php' => ['create_prescription', 'edit_prescription', 'approve_prescription', 'issue_prescription', 'amend_prescription', 'cancel_prescription'],
        'prescriptions/administration-create.php' => ['administer_medication', 'record_mar'],
        'prescriptions/administration-list.php' => ['view_prescriptions'],
        'payments/list.php' => ['view_finances', 'view_all_finances'],
        'payments/get.php' => ['view_finances', 'view_all_finances'],
        'payments/outstanding.php' => ['view_finances', 'view_all_finances'],
        'payments/total-income.php' => ['view_finances', 'view_all_finances'],
        'payments/create.php' => ['process_payments'],
        'payments/delete.php' => ['manage_finances'],
        'invoices/list.php' => ['view_finances', 'view_all_finances'],
        'invoices/create.php' => ['process_payments'],
        'payments/allocate.php' => ['allocate_payments'],
        'payments/refund.php' => ['request_refunds', 'approve_refunds', 'process_refunds'],
        'financial/migrate.php' => ['manage_financial_configuration'],
        'financial/receipts.php' => ['view_finances', 'view_all_finances'],
        'payments/total-income.php' => ['view_total_income', 'view_financial_reports', 'view_all_finances'],
        'financial/other-payments.php' => ['view_other_payments', 'create_other_payment', 'manage_other_payment_categories', 'receive_patient_advance', 'view_patient_advance'],
        'financial/other-migrate.php' => ['manage_other_payment_categories'],
        'patients/create.php' => ['register_patient'],
        'patients/update.php' => ['manage_patient_records'],
        'patients/delete.php' => ['delete_data'],
        'patients/overview.php' => ['view_patients', 'view_assigned_patients', 'view_all_patients'],
        'patients/history.php' => ['view_patients', 'view_assigned_patients', 'view_all_patients', 'manage_patient_records'],
        'patients/timeline.php' => ['view_patients', 'view_assigned_patients', 'view_all_patients'],
        'patients/submissions.php' => ['view_patients', 'manage_patient_records'],
        'patients/family-history.php' => ['view_patients', 'manage_patient_records'],
        'patients/referrals.php' => ['view_patients', 'create_referral'],
        'patients/referral-document.php' => ['view_patients', 'create_referral'],
        'patients/referral-document-download.php' => ['view_patients', 'create_referral'],
        'patients/referrals-migrate.php' => ['manage_patient_records'],
        'advice/index.php' => ['manage_patient_records', 'view_assigned_patients', 'view_all_patients', 'view_patients'],
        'patient-dashboard/summary.php' => ['view_patients', 'view_assigned_patients', 'view_all_patients'],
        'chat/conversations-list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients', 'manage_patient_records'],
        'chat/conversation-create.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients', 'manage_patient_records'],
        'chat/messages-list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients', 'manage_patient_records'],
        'chat/message-send.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients', 'manage_patient_records'],
        'chat/mark-read.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients', 'manage_patient_records'],
        'chat/unread-count.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients', 'manage_patient_records'],
        'patients/overview-migrate.php' => ['manage_patient_records'],
        'visits/list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients'],
        'visits/get.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients'],
        'visits/create.php' => ['create_visit'],
        'visits/update.php' => ['edit_visit'],
        'visits/delete.php' => ['edit_visit'],
        'vitals/list.php' => ['view_vitals'],
        'vitals/latest.php' => ['view_vitals'],
        'vitals/create.php' => ['record_vitals', 'verify_vitals'],
        'vitals/action.php' => ['correct_vitals', 'verify_vitals'],
        'vitals/migrate.php' => ['manage_vitals'],
        'investigations/list.php' => ['view_results'],
        'investigations/get.php' => ['view_results'],
        'investigations/create.php' => ['order_investigations'],
        'investigations/update-status.php' => ['complete_investigations'],
        'investigations/update-result.php' => ['update_investigation_results'],
        'investigations/delete.php' => ['order_investigations'],
        'investigations/catalog.php' => ['view_investigation_catalogue', 'manage_investigation_catalogue'],
        'investigations/action.php' => ['enter_investigation_results', 'verify_investigation_results', 'release_investigation_results', 'cancel_investigation_orders', 'collect_investigation_samples'],
        'investigations/migrate.php' => ['manage_investigation_catalogue'],
        'investigations/billing-list.php' => ['view_investigation_orders', 'view_investigation_results', 'view_finances'],
        'investigations/billing-details.php' => ['view_investigation_orders', 'view_investigation_results', 'view_finances'],
        'investigations/create-invoice.php' => ['create_investigation_invoice', 'process_payments'],
        'investigations/collect.php' => ['collect_investigation_payment', 'process_payments'],
        'investigations/rates-list.php' => ['view_investigation_catalogue', 'manage_investigation_catalogue'],
        'investigations/rates-save.php' => ['manage_investigation_catalogue'],
        'clinical/encounters-list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients'],
        'clinical/notes-list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients'],
        'clinical/orders-list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients'],
        'clinical/observations-list.php' => ['view_assigned_patients', 'view_all_patients', 'view_patients'],
        'clinical/encounters-create.php' => ['create_visit'],
        'clinical/notes-create.php' => ['create_visit'],
        'clinical/notes-update.php' => ['edit_visit'],
        'clinical/progress-create.php' => ['create_visit'],
        'clinical/progress-update.php' => ['edit_visit'],
        'clinical/progress-finalize.php' => ['finalize_diagnosis', 'approve_prescription'],
        'clinical/progress-amend.php' => ['edit_visit', 'finalize_diagnosis'],
        'clinical/notes-delete.php' => ['edit_visit'],
        'clinical/orders-create.php' => ['order_investigations'],
        'clinical/orders-delete.php' => ['order_investigations'],
        'clinical/observations-create.php' => ['record_vitals', 'verify_vitals'],
        'handover/index.php' => ['create_handover', 'edit_visit', 'view_assigned_patients', 'view_all_patients', 'view_patients'],
        'beds/list.php' => ['view_beds'],
        'beds/create.php' => ['manage_beds'],
        'beds/assign.php' => ['manage_beds'],
        'beds/release.php' => ['manage_beds'],
        'beds/transfer.php' => ['manage_beds'],
    ];

    $required = $rules[$endpoint] ?? null;
    if ($required === ['system_admin']) {
        if ($role !== 'admin' || ($user['session_type'] ?? '') !== 'user') {
            errorResponse('Access denied. Full System Admin access is required.', 403);
        }
        return;
    }
    if ($required !== null && !hasAnyPermission($user, $required)) {
        errorResponse('Access denied. You do not have permission for this operation.', 403);
    }
}
