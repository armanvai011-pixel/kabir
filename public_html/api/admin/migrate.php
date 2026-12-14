<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';

handleCors();
requireMethod('POST');
requireAdmin();
requireCsrfToken();

$sqlFile = __DIR__ . '/001_central_admin.sql';
$sql = file_get_contents($sqlFile);
if (!is_string($sql) || trim($sql) === '') errorResponse('Admin migration file is unavailable.', 500);

try {
    $db = Database::getInstance();
    $statements = array_filter(array_map('trim', explode(';', $sql)));
    $db->beginTransaction();
    foreach ($statements as $statement) {
        if ($statement !== '') $db->exec($statement);
    }
    $chamberSqlFile = __DIR__ . '/../doctor-profiles/002_chambers.sql';
    $chamberSql = file_get_contents($chamberSqlFile);
    if (!is_string($chamberSql) || trim($chamberSql) === '') {
        throw new RuntimeException('Doctor chamber migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $chamberSql) ?: [])) as $statement) {
        if ($statement !== '') $db->exec($statement);
    }

    $navigationSqlFile = __DIR__ . '/../navigation/001_create_navigation.sql';
    $navigationSql = file_get_contents($navigationSqlFile);
    if (!is_string($navigationSql) || trim($navigationSql) === '') {
        throw new RuntimeException('Navigation migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', explode(';', $navigationSql))) as $statement) {
        if ($statement !== '') {
            $db->exec($statement);
        }
    }
    $wardRoundSqlFile = __DIR__ . '/../ward-round/001_ward_round.sql';
    $wardRoundSql = file_get_contents($wardRoundSqlFile);
    if (!is_string($wardRoundSql) || trim($wardRoundSql) === '') {
        throw new RuntimeException('Ward Round migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', explode(';', $wardRoundSql))) as $statement) {
        if ($statement !== '') {
            $db->exec($statement);
        }
    }
    $appointmentPaymentSqlFile = __DIR__ . '/../appointments/payment-migration.sql';
    $appointmentPaymentSql = file_get_contents($appointmentPaymentSqlFile);
    if (!is_string($appointmentPaymentSql) || trim($appointmentPaymentSql) === '') {
        throw new RuntimeException('Appointment Payment migration file is unavailable.');
    }
    $appointmentPaymentStatements = preg_split('/;\s*(?:\r?\n|$)/', $appointmentPaymentSql) ?: [];
    foreach ($appointmentPaymentStatements as $statement) {
        $statement = trim($statement);
        if ($statement !== '' && stripos($statement, 'DELIMITER') === false) {
            $db->exec($statement);
        }
    }
    $procedureSqlFile = __DIR__ . '/../procedures/migration.sql';
    $procedureSql = file_get_contents($procedureSqlFile);
    if (!is_string($procedureSql) || trim($procedureSql) === '') {
        throw new RuntimeException('Procedure migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $procedureSql) ?: [])) as $statement) {
        if ($statement !== '') $db->exec($statement);
    }
    $otherPaymentSqlFile = __DIR__ . '/../financial/other-migration.sql';
    $otherPaymentSql = file_get_contents($otherPaymentSqlFile);
    if (!is_string($otherPaymentSql) || trim($otherPaymentSql) === '') {
        throw new RuntimeException('Other Payment migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $otherPaymentSql) ?: [])) as $statement) {
        if ($statement !== '') $db->exec($statement);
    }
    $staffSqlFile = __DIR__ . '/../staff/staff-migration.sql';
    $staffSql = file_get_contents($staffSqlFile);
    if (!is_string($staffSql) || trim($staffSql) === '') {
        throw new RuntimeException('Staff migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $staffSql) ?: [])) as $statement) {
        if ($statement !== '') $db->exec($statement);
    }
    $auditSqlFile = __DIR__ . '/../audit/migration.sql';
    $auditSql = file_get_contents($auditSqlFile);
    if (!is_string($auditSql) || trim($auditSql) === '') {
        throw new RuntimeException('Audit migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $auditSql) ?: [])) as $statement) {
        if ($statement !== '' && stripos($statement, 'DELIMITER') === false) $db->exec($statement);
    }
    $overviewSqlFile = __DIR__ . '/../patients/overview-migration.sql';
    $overviewSql = file_get_contents($overviewSqlFile);
    if (!is_string($overviewSql) || trim($overviewSql) === '') {
        throw new RuntimeException('Patient Overview migration file is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $overviewSql) ?: [])) as $statement) {
        if ($statement !== '' && stripos($statement, 'ALTER TABLE') === false) $db->exec($statement);
    }
    $prescriptionColumns = [
        'status' => "VARCHAR(32) NOT NULL DEFAULT 'issued'",
        'source_type' => "VARCHAR(32) NOT NULL DEFAULT 'opd'",
        'appointment_id' => 'INT UNSIGNED NULL',
        'admission_id' => 'INT UNSIGNED NULL',
        'draft_owner_user_id' => 'INT UNSIGNED NULL',
        'prescribed_by' => 'INT UNSIGNED NULL',
        'created_by' => 'INT UNSIGNED NULL',
        'approved_by' => 'INT UNSIGNED NULL',
        'approved_at' => 'DATETIME NULL',
        'rejected_by' => 'INT UNSIGNED NULL',
        'rejected_at' => 'DATETIME NULL',
        'rejection_feedback' => 'TEXT NULL',
        'signed_by' => 'INT UNSIGNED NULL',
        'signed_at' => 'DATETIME NULL',
        'cancelled_by' => 'INT UNSIGNED NULL',
        'cancelled_at' => 'DATETIME NULL',
        'cancellation_reason' => 'TEXT NULL',
        'amended_from_id' => 'INT UNSIGNED NULL',
        'superseded_by_id' => 'INT UNSIGNED NULL',
        'submitted_at' => 'DATETIME NULL',
        'valid_until' => 'DATE NULL',
        'advice' => 'TEXT NULL',
        'follow_up_date' => 'DATE NULL',
        'clinical_notes' => 'TEXT NULL',
        'reference_number' => 'VARCHAR(64) NULL',
        'issued_at' => 'DATETIME NULL',
    ];
    $existingPrescriptionColumns = $db->query("SHOW COLUMNS FROM prescriptions")->fetchAll(PDO::FETCH_COLUMN);
    foreach ($prescriptionColumns as $column => $definition) {
        if (!in_array($column, $existingPrescriptionColumns, true)) {
            $db->exec("ALTER TABLE prescriptions ADD COLUMN {$column} {$definition}");
        }
    }
    $medicationColumns = [
        'generic_name' => 'VARCHAR(255) NULL',
        'strength' => 'VARCHAR(100) NULL',
        'dose_unit' => 'VARCHAR(50) NULL',
        'quantity' => 'VARCHAR(100) NULL',
        'refill_count' => 'INT UNSIGNED NULL',
        'timing_instructions' => 'TEXT NULL',
        'drug_name' => 'VARCHAR(255) NULL',
        'is_controlled' => 'TINYINT(1) NOT NULL DEFAULT 0',
        'dispensed_as' => 'VARCHAR(32) NULL',
        'substituted_brand' => 'VARCHAR(255) NULL',
        'titration_json' => 'TEXT NULL',
        'prescription_type' => 'VARCHAR(32) NULL',
    ];
    $existingMedicationColumns = $db->query("SHOW COLUMNS FROM prescription_medications")->fetchAll(PDO::FETCH_COLUMN);
    foreach ($medicationColumns as $column => $definition) {
        if (!in_array($column, $existingMedicationColumns, true)) {
            $db->exec("ALTER TABLE prescription_medications ADD COLUMN {$column} {$definition}");
        }
    }
    $db->exec("
        CREATE TABLE IF NOT EXISTS prescription_events (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            prescription_id INT UNSIGNED NOT NULL,
            actor_user_id INT UNSIGNED NOT NULL,
            action VARCHAR(32) NOT NULL,
            reason TEXT NULL,
            metadata TEXT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_prescription_events_prescription (prescription_id),
            KEY idx_prescription_events_actor (actor_user_id),
            KEY idx_prescription_events_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $db->exec("
        CREATE TABLE IF NOT EXISTS medication_administrations (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            patient_id INT UNSIGNED NOT NULL,
            prescription_id INT UNSIGNED NULL,
            prescription_medication_id INT UNSIGNED NULL,
            admission_id INT UNSIGNED NULL,
            visit_id INT UNSIGNED NULL,
            administered_by INT UNSIGNED NULL,
            administered_at DATETIME NULL,
            scheduled_at DATETIME NULL,
            status VARCHAR(32) NOT NULL DEFAULT 'given',
            dose_given VARCHAR(255) NULL,
            route VARCHAR(50) NULL,
            notes TEXT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_mar_patient (patient_id),
            KEY idx_mar_prescription (prescription_id),
            KEY idx_mar_medication (prescription_medication_id),
            KEY idx_mar_admission (admission_id),
            KEY idx_mar_status_time (status, administered_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $itemColumns = $db->query("SHOW COLUMNS FROM app_navigation_items")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('visibility_mode', $itemColumns, true)) {
        $db->exec(
            "ALTER TABLE app_navigation_items
             ADD COLUMN visibility_mode VARCHAR(32) NOT NULL DEFAULT 'permission'
             AFTER required_permission"
        );
    }

    $permissions = [
        'view_admins'=>'System','create_admin'=>'System','edit_admin'=>'System','manage_roles'=>'System','manage_permissions'=>'System',
        'manage_users'=>'System','manage_settings'=>'System','manage_navigation'=>'System','view_audit_logs'=>'System','manage_sessions'=>'System',
        'manage_homepage_content'=>'Website','manage_hero_section'=>'Website','publish_homepage_content'=>'Website','manage_announcements'=>'Website',
        'manage_testimonials'=>'Website','manage_gallery'=>'Website','view_doctors'=>'Doctor','create_doctor'=>'Doctor',
        'edit_doctor'=>'Doctor','publish_doctor'=>'Doctor','archive_doctor'=>'Doctor','manage_doctor_cv'=>'Doctor',
        'view_appointments'=>'Appointments','create_appointment'=>'Appointments','confirm_appointment'=>'Appointments',
        'reschedule_appointment'=>'Appointments','cancel_appointment'=>'Appointments','manage_appointment_schedule'=>'Appointments',
        'view_patients'=>'Patient','create_patient'=>'Patient','edit_patient'=>'Patient','deactivate_patient'=>'Patient',
        'view_staff'=>'Staff','create_staff'=>'Staff','edit_staff'=>'Staff','deactivate_staff'=>'Staff',
        'manage_classroom'=>'Education','manage_courses'=>'Education','manage_lessons'=>'Education','manage_quizzes'=>'Education',
        'upload_video'=>'Video','publish_video'=>'Video','archive_video'=>'Video','manage_recommendations'=>'Video',
        'view_finance'=>'Finance','manage_payments'=>'Finance','issue_refunds'=>'Finance','view_financial_reports'=>'Finance',
        'view_ward_rounds'=>'Clinical','create_ward_round'=>'Clinical','finalize_ward_round'=>'Clinical','amend_ward_round'=>'Clinical',
        'view_prescriptions'=>'Prescriptions','create_prescription'=>'Prescriptions','edit_prescription'=>'Prescriptions',
        'submit_prescription'=>'Prescriptions','approve_prescription'=>'Prescriptions','issue_prescription'=>'Prescriptions',
        'amend_prescription'=>'Prescriptions','cancel_prescription'=>'Prescriptions','administer_medication'=>'Prescriptions',
        'record_mar'=>'Prescriptions',
        'view_investigation_catalogue'=>'Investigations','manage_investigation_catalogue'=>'Investigations',
        'order_investigations'=>'Investigations','view_investigation_orders'=>'Investigations',
        'enter_investigation_results'=>'Investigations','verify_investigation_results'=>'Investigations',
        'release_investigation_results'=>'Investigations','cancel_investigation_orders'=>'Investigations',
        'collect_investigation_samples'=>'Investigations','view_investigation_results'=>'Investigations',
        'view_finances'=>'Finance','view_all_finances'=>'Finance','process_payments'=>'Finance',
        'allocate_payments'=>'Finance','request_refunds'=>'Finance','approve_refunds'=>'Finance',
        'process_refunds'=>'Finance','cancel_invoices'=>'Finance','write_off_invoices'=>'Finance',
        'manage_financial_configuration'=>'Finance','manage_finances'=>'Finance',
        'view_appointment_payment'=>'Appointments','view_appointment_fee'=>'Appointments',
        'manage_appointment_fee'=>'Appointments','create_appointment_invoice'=>'Appointments',
        'record_appointment_payment'=>'Appointments','apply_appointment_advance'=>'Appointments',
        'view_other_payments'=>'Finance','create_other_payment'=>'Finance',
        'manage_other_payment_categories'=>'Finance','receive_patient_advance'=>'Finance',
        'view_patient_advance'=>'Finance','allocate_advance'=>'Finance','print_receipts'=>'Finance',
        'view_other_payments'=>'Finance','create_other_payment'=>'Finance',
        'manage_other_payment_categories'=>'Finance','receive_patient_advance'=>'Finance',
        'view_patient_advance'=>'Finance',
        'view_procedure_catalogue'=>'Procedures','manage_procedure_catalogue'=>'Procedures',
        'view_procedure_orders'=>'Procedures','create_procedure_order'=>'Procedures',
        'update_procedure_clinical_status'=>'Procedures','view_procedure_fees'=>'Procedures',
        'create_procedure_invoice'=>'Procedures','collect_procedure_payment'=>'Procedures',
        'apply_procedure_advance'=>'Procedures','print_procedure_receipt'=>'Procedures',
        'cancel_procedure_order'=>'Procedures',
        'view_total_income'=>'Finance','view_provider_income'=>'Finance','view_department_income'=>'Finance',
        'view_outstanding_balances'=>'Finance','export_financial_reports'=>'Finance',
        'view_audit_logs'=>'System','view_clinical_audit'=>'System','view_financial_audit'=>'System',
        'view_staff_security_audit'=>'System','view_authentication_audit'=>'System',
        'export_audit_logs'=>'System','manage_audit'=>'System',
        'staff.manage_profiles'=>'Staff','manage_staff_leave'=>'Staff',
        'create_referral'=>'Clinical',
    ];
    $insertPermission = $db->prepare(
        'INSERT IGNORE INTO admin_permissions (key_name,module_name,description) VALUES (:key,:module,:description)'
    );
    foreach ($permissions as $key => $module) {
        $insertPermission->execute([':key'=>$key,':module'=>$module,':description'=>'Central administration permission']);
    }

    $assignments = [
        'super_admin' => array_values(array_diff(array_keys($permissions), ['manage_announcements'])),
        'system_admin' => ['view_admins','create_admin','edit_admin','manage_users','manage_settings','manage_navigation','view_audit_logs','manage_sessions','view_staff','create_staff','edit_staff','deactivate_staff','manage_announcements','manage_hero_section'],
        'content_admin' => ['manage_homepage_content','publish_homepage_content','manage_testimonials','manage_gallery','view_doctors','create_doctor','edit_doctor','publish_doctor','manage_doctor_cv'],
        'appointment_admin' => ['view_appointments','create_appointment','confirm_appointment','reschedule_appointment','cancel_appointment','manage_appointment_schedule','view_patients'],
        'finance_admin' => ['view_finance','manage_payments','issue_refunds','view_financial_reports','view_appointments'],
        'medical_education_admin' => ['manage_classroom','manage_courses','manage_lessons','manage_quizzes','upload_video','publish_video','archive_video','manage_recommendations'],
    ];
    foreach ($assignments as $roleSlug=>$keys) {
        $roleStmt=$db->prepare('SELECT id FROM admin_roles WHERE slug=:slug');
        $roleStmt->execute([':slug'=>$roleSlug]);
        $roleId=(int)$roleStmt->fetchColumn();
        if (!$roleId) continue;
        foreach ($keys as $key) {
            $permissionStmt=$db->prepare('SELECT id FROM admin_permissions WHERE key_name=:key');
            $permissionStmt->execute([':key'=>$key]);
            $permissionId=(int)$permissionStmt->fetchColumn();
            if ($permissionId) $db->prepare('INSERT IGNORE INTO admin_role_permissions (role_id,permission_id) VALUES (:role,:permission)')
                ->execute([':role'=>$roleId,':permission'=>$permissionId]);
        }
    }
    $db->exec(
        "DELETE rp FROM admin_role_permissions rp
         JOIN admin_roles r ON r.id=rp.role_id AND r.slug IN ('super_admin','content_admin')
         JOIN admin_permissions p ON p.id=rp.permission_id AND p.key_name='manage_announcements'"
    );

    $db->commit();
    successResponse(['migrated'=>true], 'Central administration schema migration completed');
} catch (Throwable $e) {
    if ($db->inTransaction()) $db->rollBack();
    error_log('Central admin migration failed: '.$e->getMessage());
    errorResponse('Could not migrate central administration schema.',500);
}
