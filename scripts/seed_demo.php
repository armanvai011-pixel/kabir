<?php
/**
 * Idempotent demo seeder. Run only in DEMO_MODE=true.
 *
 * Usage:
 *   php scripts/seed_demo.php seed
 *   php scripts/seed_demo.php reset
 *   php scripts/seed_demo.php status
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    echo "CLI only\n";
    exit(1);
}

require_once __DIR__ . '/../public_html/config.php';
require_once __DIR__ . '/../public_html/api/database.php';

if (!DEMO_MODE) {
    fwrite(STDERR, "Refusing to seed: DEMO_MODE is not enabled.\n");
    exit(1);
}

$action = $argv[1] ?? 'status';
$db = Database::getInstance();

function tableExists(PDO $db, string $table): bool {
    $stmt = $db->prepare(
        'SELECT 1 FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table LIMIT 1'
    );
    $stmt->execute([':table' => $table]);
    return (bool) $stmt->fetchColumn();
}

function columnExists(PDO $db, string $table, string $column): bool {
    if (!tableExists($db, $table)) return false;
    $stmt = $db->prepare(
        'SELECT 1 FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = :column LIMIT 1'
    );
    $stmt->execute([':table' => $table, ':column' => $column]);
    return (bool) $stmt->fetchColumn();
}

function ensureDemoSchema(PDO $db): void {
    $migration = file_get_contents(__DIR__ . '/../database/demo_mode_migration.sql');
    if ($migration === false) throw new RuntimeException('Demo migration could not be read.');
    $db->exec($migration);
}

function markDemo(PDO $db, string $table, int $id, string $key): void {
    if (!columnExists($db, $table, 'is_demo')) return;
    $db->prepare("UPDATE `$table` SET is_demo = 1 WHERE id = :id")->execute([':id' => $id]);
    $stmt = $db->prepare(
        'INSERT IGNORE INTO demo_markers (table_name, record_id, demo_key) VALUES (:table_name, :record_id, :demo_key)'
    );
    $stmt->execute([':table_name' => $table, ':record_id' => $id, ':demo_key' => $key]);
}

function credentialPath(): string {
    $configured = (string) DEMO_CREDENTIAL_FILE;
    return str_starts_with($configured, '/') ? $configured : realpath(__DIR__ . '/..') . '/' . ltrim($configured, './');
}

function loadExistingPasswords(): array {
    $path = credentialPath();
    if (!is_file($path)) return [];
    $content = file_get_contents($path);
    if ($content === false) return [];
    $passwords = [];
    $currentUser = null;
    foreach (preg_split('/\R/', $content) as $line) {
        if (preg_match('/^User ID:\s*(.+)$/', $line, $match)) $currentUser = trim($match[1]);
        if ($currentUser && preg_match('/^Temporary Password:\s*(.+)$/', $line, $match)) {
            $passwords[$currentUser] = trim($match[1]);
            $currentUser = null;
        }
    }
    return $passwords;
}

function randomPassword(): string {
    $bytes = random_bytes(18);
    return rtrim(strtr(base64_encode($bytes), '+/', '-_'), '=');
}

function demoPassword(array &$existing, string $userId): string {
    if (isset($existing[$userId]) && $existing[$userId] !== '') return $existing[$userId];
    $password = randomPassword();
    $existing[$userId] = $password;
    return $password;
}

function insertUser(PDO $db, array &$existingPasswords, array $spec): array {
    $email = $spec['email'];
    $stmt = $db->prepare('SELECT id, is_demo FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $found = $stmt->fetch(PDO::FETCH_ASSOC);
    $password = demoPassword($existingPasswords, $spec['user_id']);
    $hash = password_hash($password, PASSWORD_BCRYPT);

    if ($found) {
        if (!(int) ($found['is_demo'] ?? 0)) {
            throw new RuntimeException("Refusing to overwrite a real account: $email");
        }
        $stmt = $db->prepare(
            'UPDATE users SET password_hash=:password_hash, full_name=:full_name, role=:role,
             requested_category=:requested_category, specialization=:specialization, phone=:phone,
             is_active=1, registration_status="approved", approval_status="approved",
             email_verified_at=COALESCE(email_verified_at, NOW()), is_demo=1, updated_at=NOW()
             WHERE id=:id'
        );
        $stmt->execute([
            ':password_hash' => $hash, ':full_name' => $spec['name'], ':role' => $spec['role'],
            ':requested_category' => $spec['category'] ?? $spec['role'],
            ':specialization' => $spec['specialization'] ?? null, ':phone' => $spec['phone'] ?? null,
            ':id' => (int) $found['id'],
        ]);
        $id = (int) $found['id'];
        $updated = true;
    } else {
        $stmt = $db->prepare(
            'INSERT INTO users (email,password_hash,full_name,role,requested_category,actual_role,
             specialization,phone,is_active,registration_status,approval_status,email_verified_at,is_demo)
             VALUES (:email,:password_hash,:full_name,:role,:requested_category,:actual_role,
             :specialization,:phone,1,"approved","approved",NOW(),1)'
        );
        $stmt->execute([
            ':email' => $email, ':password_hash' => $hash, ':full_name' => $spec['name'],
            ':role' => $spec['role'], ':requested_category' => $spec['category'] ?? $spec['role'],
            ':actual_role' => $spec['role'], ':specialization' => $spec['specialization'] ?? null,
            ':phone' => $spec['phone'] ?? null,
        ]);
        $id = (int) $db->lastInsertId();
        $updated = false;
    }
    markDemo($db, 'users', $id, 'user:' . $spec['user_id']);
    return ['id' => $id, 'password' => $password, 'updated' => $updated];
}

function insertAdmin(PDO $db, array &$existingPasswords, array $spec): array {
    $stmt = $db->prepare('SELECT id,is_demo FROM admin_accounts WHERE username=:username LIMIT 1');
    $stmt->execute([':username' => $spec['user_id']]);
    $found = $stmt->fetch(PDO::FETCH_ASSOC);
    $password = demoPassword($existingPasswords, $spec['user_id']);
    $hash = password_hash($password, PASSWORD_BCRYPT);
    if ($found) {
        if (!(int) ($found['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real admin account.');
        $db->prepare(
            'UPDATE admin_accounts SET password_hash=:password_hash, display_name=:display_name,
             is_active=1, approval_status="approved", is_demo=1, updated_at=NOW() WHERE id=:id'
        )->execute([':password_hash' => $hash, ':display_name' => $spec['name'], ':id' => (int) $found['id']]);
        $id = (int) $found['id'];
        $updated = true;
    } else {
        $db->prepare(
            'INSERT INTO admin_accounts (username,password_hash,display_name,is_active,approval_status,is_demo)
             VALUES (:username,:password_hash,:display_name,1,"approved",1)'
        )->execute([':username' => $spec['user_id'], ':password_hash' => $hash, ':display_name' => $spec['name']]);
        $id = (int) $db->lastInsertId();
        $updated = false;
    }
    $role = $db->prepare('SELECT id FROM admin_roles WHERE slug="admin" LIMIT 1');
    $role->execute();
    $roleId = $role->fetchColumn();
    if ($roleId) {
        $db->prepare(
            'INSERT IGNORE INTO admin_account_roles (account_type,account_id,role_id) VALUES ("admin_account",:account_id,:role_id)'
        )->execute([':account_id' => $id, ':role_id' => (int) $roleId]);
    }
    markDemo($db, 'admin_accounts', $id, 'admin:' . $spec['user_id']);
    return ['id' => $id, 'password' => $password, 'updated' => $updated];
}

function seed(PDO $db): array {
    ensureDemoSchema($db);
    $existingPasswords = loadExistingPasswords();
    $runStmt = $db->prepare(
        'INSERT INTO demo_seed_runs (action,status,executed_by,started_at)
         VALUES ("seed","running","cli",NOW())'
    );
    $runStmt->execute();
    $runId = (int) $db->lastInsertId();
    $created = 0;
    $updated = 0;
    $accounts = [];
    try {
        $db->beginTransaction();
        $admins = [
            ['user_id' => 'DEMO-ADMIN-01', 'name' => 'Demo Administrator One', 'email' => 'demo.admin01@example.invalid'],
            ['user_id' => 'DEMO-ADMIN-02', 'name' => 'Demo Administrator Two', 'email' => 'demo.admin02@example.invalid'],
        ];
        foreach ($admins as $spec) {
            $result = insertAdmin($db, $existingPasswords, $spec);
            $result['role'] = 'Administrator';
            $accounts[] = $result + $spec;
            $created += $result['updated'] ? 0 : 1;
            $updated += $result['updated'] ? 1 : 0;
        }

        $doctorSpecs = [
            ['user_id'=>'DEMO-DOCTOR-01','email'=>'demo.doctor01@example.invalid','name'=>'Dr. Demo Cardiology','role'=>'doctor','category'=>'Doctor','specialization'=>'Cardiology','phone'=>'8801700001001'],
            ['user_id'=>'DEMO-DOCTOR-02','email'=>'demo.doctor02@example.invalid','name'=>'Dr. Demo Neurology','role'=>'doctor','category'=>'Doctor','specialization'=>'Neurology','phone'=>'8801700001002'],
        ];
        $doctorUsers = [];
        foreach ($doctorSpecs as $spec) {
            $result = insertUser($db, $existingPasswords, $spec);
            $doctorUsers[] = $result;
            $accounts[] = $result + $spec;
            $created += $result['updated'] ? 0 : 1;
            $updated += $result['updated'] ? 1 : 0;
        }

        foreach ($doctorUsers as $index => $doctor) {
            $n = $index + 1;
            $profileStmt = $db->prepare(
                'SELECT id,is_demo FROM doctor_profiles WHERE user_id=:user_id LIMIT 1'
            );
            $profileStmt->execute([':user_id' => $doctor['id']]);
            $profile = $profileStmt->fetch(PDO::FETCH_ASSOC);
            if ($profile) {
                if (!(int) ($profile['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real doctor profile.');
                $profileId = (int) $profile['id'];
                $db->prepare(
                    'UPDATE doctor_profiles SET name=:name,specialty=:specialty,status="published",homepage_visible=1,
                     is_featured=1,is_demo=1,deleted_at=NULL,updated_at=NOW() WHERE id=:id'
                )->execute([':name'=>$doctorSpecs[$index]['name'],':specialty'=>$doctorSpecs[$index]['specialization'],':id'=>$profileId]);
            } else {
                $slug = 'demo-doctor-' . $n;
                $db->prepare(
                    'INSERT INTO doctor_profiles (slug,user_id,name,designation,specialty,short_bio,status,homepage_visible,is_featured,is_demo,published_at)
                     VALUES (:slug,:user_id,:name,:designation,:specialty,:short_bio,"published",1,1,1,NOW())'
                )->execute([
                    ':slug'=>$slug, ':user_id'=>$doctor['id'], ':name'=>$doctorSpecs[$index]['name'],
                    ':designation'=>'Consultant', ':specialty'=>$doctorSpecs[$index]['specialization'],
                    ':short_bio'=>'Synthetic DEMO profile.',
                ]);
                $profileId = (int) $db->lastInsertId();
            }
            markDemo($db, 'doctor_profiles', $profileId, 'doctor-profile:' . $n);

            $chamber = $db->prepare('SELECT id,is_demo FROM doctor_chambers WHERE doctor_profile_id=:profile_id LIMIT 1');
            $chamber->execute([':profile_id'=>$profileId]);
            $foundChamber = $chamber->fetch(PDO::FETCH_ASSOC);
            if ($foundChamber) {
                if (!(int) ($foundChamber['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real chamber.');
                $chamberId = (int) $foundChamber['id'];
                $db->prepare(
                    'UPDATE doctor_chambers SET name_en=:name,address_en=:address,visiting_days=:days,opens_at="09:00",closes_at="13:00",is_active=1,is_demo=1 WHERE id=:id'
                )->execute([':name'=>"DEMO Chamber {$n}",':address'=>"Synthetic address {$n}",':days'=>'Sunday, Tuesday, Thursday',':id'=>$chamberId]);
            } else {
                $db->prepare(
                    'INSERT INTO doctor_chambers (doctor_profile_id,name_en,address_en,visiting_days,opens_at,closes_at,is_active,is_demo)
                     VALUES (:profile_id,:name,:address,:days,"09:00","13:00",1,1)'
                )->execute([':profile_id'=>$profileId,':name'=>"DEMO Chamber {$n}",':address'=>"Synthetic address {$n}",':days'=>'Sunday, Tuesday, Thursday']);
                $chamberId = (int) $db->lastInsertId();
            }
            markDemo($db, 'doctor_chambers', $chamberId, 'doctor-chamber:' . $n);
        }

        $patients = [];
        for ($n = 1; $n <= 2; $n++) {
            $phone = '880180000200' . $n;
            $register = 'DEMO-PATIENT-0' . $n;
            $password = demoPassword($existingPasswords, $register);
            $hash = password_hash($password, PASSWORD_BCRYPT);
            $patientStmt = $db->prepare('SELECT id,is_demo FROM patients WHERE register_number=:register LIMIT 1');
            $patientStmt->execute([':register'=>$register]);
            $found = $patientStmt->fetch(PDO::FETCH_ASSOC);
            if ($found) {
                if (!(int) ($found['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real patient.');
                $patientId = (int) $found['id'];
                $db->prepare(
                    'UPDATE patients SET full_name=:name,gender=:gender,address="Synthetic DEMO address",status="Active",is_demo=1,updated_at=NOW() WHERE id=:id'
                )->execute([':name'=>"Demo Patient {$n}",':gender'=>$n===1?'female':'male',':id'=>$patientId]);
                $updated++;
            } else {
                $db->prepare(
                    'INSERT INTO patients (register_number,full_name,gender,phone,email,address,status,registration_complete,is_demo)
                     VALUES (:register,:name,:gender,:phone,:email,"Synthetic DEMO address","Active",1,1)'
                )->execute([
                    ':register'=>$register, ':name'=>"Demo Patient {$n}", ':gender'=>$n===1?'female':'male',
                    ':phone'=>$phone, ':email'=>"demo.patient{$n}@example.invalid",
                ]);
                $patientId = (int) $db->lastInsertId();
                $created++;
            }
            markDemo($db, 'patients', $patientId, 'patient:' . $register);
            $loginStmt = $db->prepare('SELECT id,is_demo FROM patient_login WHERE patient_id=:patient_id LIMIT 1');
            $loginStmt->execute([':patient_id'=>$patientId]);
            $login = $loginStmt->fetch(PDO::FETCH_ASSOC);
            if ($login) {
                if (!(int) ($login['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real patient login.');
                $db->prepare(
                    'UPDATE patient_login SET phone=:phone,password_hash=:password_hash,status="approved",is_demo=1,updated_at=NOW() WHERE id=:id'
                )->execute([':phone'=>$phone, ':password_hash'=>$hash, ':id'=>(int)$login['id']]);
                $loginId = (int) $login['id'];
            } else {
                $db->prepare(
                    'INSERT INTO patient_login (patient_id,phone,password_hash,full_name,status,is_demo,approved_at)
                     VALUES (:patient_id,:phone,:password_hash,:name,"approved",1,NOW())'
                )->execute([':patient_id'=>$patientId, ':phone'=>$phone, ':password_hash'=>$hash, ':name'=>"Demo Patient {$n}"]);
                $loginId = (int) $db->lastInsertId();
                $created++;
            }
            markDemo($db, 'patient_login', $loginId, 'patient-login:' . $register);
            $patients[] = ['id'=>$patientId,'register'=>$register,'password'=>$password,'phone'=>$phone];
            $accounts[] = ['user_id'=>$register,'role'=>'Patient','name'=>"Demo Patient {$n}",'phone'=>$phone,'password'=>$password,'email'=>null,'updated'=>false];
        }

        $staffSpecs = [
            ['user_id'=>'DEMO-NURSE-01','email'=>'demo.nurse01@example.invalid','name'=>'Demo Nurse One','role'=>'nurse','category'=>'Nurse','phone'=>'8801700003001','department'=>'Inpatient Nursing'],
            ['user_id'=>'DEMO-NURSE-02','email'=>'demo.nurse02@example.invalid','name'=>'Demo Nurse Two','role'=>'nurse','category'=>'Nurse','phone'=>'8801700003002','department'=>'Inpatient Nursing'],
            ['user_id'=>'DEMO-ACCOUNTANT-01','email'=>'demo.accountant01@example.invalid','name'=>'Demo Accountant One','role'=>'accountant','category'=>'Accountant','phone'=>'8801700004001','department'=>'Finance'],
            ['user_id'=>'DEMO-ACCOUNTANT-02','email'=>'demo.accountant02@example.invalid','name'=>'Demo Accountant Two','role'=>'accountant','category'=>'Accountant','phone'=>'8801700004002','department'=>'Finance'],
        ];
        $staffUsers = [];
        foreach ($staffSpecs as $spec) {
            $result = insertUser($db, $existingPasswords, $spec);
            $staffUsers[] = $result + $spec;
            $accounts[] = $result + $spec;
            $created += $result['updated'] ? 0 : 1;
            $updated += $result['updated'] ? 1 : 0;
            $profile = $db->prepare('SELECT id,is_demo FROM staff_profiles WHERE user_id=:user_id LIMIT 1');
            $profile->execute([':user_id'=>$result['id']]);
            $foundProfile = $profile->fetch(PDO::FETCH_ASSOC);
            if ($foundProfile) {
                if (!(int) ($foundProfile['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real staff profile.');
                $profileId = (int) $foundProfile['id'];
                $db->prepare(
                    'UPDATE staff_profiles SET employee_number=:employee,department=:department,designation=:designation,employment_status="active",is_demo=1,updated_at=NOW() WHERE id=:id'
                )->execute([':employee'=>$spec['user_id'],':department'=>$spec['department'],':designation'=>$spec['category'],':id'=>$profileId]);
            } else {
                $db->prepare(
                    'INSERT INTO staff_profiles (user_id,employee_number,department,designation,employment_status,is_demo)
                     VALUES (:user_id,:employee,:department,:designation,"active",1)'
                )->execute([':user_id'=>$result['id'],':employee'=>$spec['user_id'],':department'=>$spec['department'],':designation'=>$spec['category']]);
                $profileId = (int) $db->lastInsertId();
                $created++;
            }
            markDemo($db, 'staff_profiles', $profileId, 'staff-profile:' . $spec['user_id']);

            $roleStmt = $db->prepare('SELECT id FROM admin_roles WHERE slug=:slug LIMIT 1');
            $roleStmt->execute([':slug'=>$spec['role']]);
            $roleId = $roleStmt->fetchColumn();
            if ($roleId) {
                $db->prepare(
                    'INSERT IGNORE INTO user_roles (user_id,role_id) VALUES (:user_id,:role_id)'
                )->execute([':user_id'=>$result['id'],':role_id'=>(int)$roleId]);
            }
        }

        // Two classroom courses owned by the two demo doctors.
        for ($n = 1; $n <= 2; $n++) {
            $doctorUserId = (int) $doctorUsers[$n - 1]['id'];
            $course = $db->prepare('SELECT id,is_demo FROM classroom_courses WHERE title=:title LIMIT 1');
            $title = "DEMO {$n}: Synthetic Medical Learning";
            $course->execute([':title'=>$title]);
            $found = $course->fetch(PDO::FETCH_ASSOC);
            if ($found) {
                if (!(int) ($found['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real classroom.');
                $courseId = (int) $found['id'];
                $db->prepare('UPDATE classroom_courses SET status="published",is_demo=1,instructor_id=:instructor,updated_at=NOW() WHERE id=:id')
                    ->execute([':instructor'=>$doctorUserId,':id'=>$courseId]);
            } else {
                $db->prepare(
                    'INSERT INTO classroom_courses (title,description,category,instructor_id,status,is_demo)
                     VALUES (:title,"Synthetic DEMO classroom.","Medical Education",:instructor,"published",1)'
                )->execute([':title'=>$title,':instructor'=>$doctorUserId]);
                $courseId = (int) $db->lastInsertId();
                $created++;
            }
            markDemo($db, 'classroom_courses', $courseId, 'classroom:' . $n);
        }

        // Appointments, linked to demo doctors/patients/chambers.
        $profileIds = [];
        $profileRows = $db->query("SELECT id FROM doctor_profiles WHERE is_demo=1 ORDER BY id LIMIT 2");
        foreach ($profileRows as $row) $profileIds[] = (int) $row['id'];
        $chamberRows = $db->query("SELECT id FROM doctor_chambers WHERE is_demo=1 ORDER BY id LIMIT 2");
        $chamberIds = [];
        foreach ($chamberRows as $row) $chamberIds[] = (int) $row['id'];
        $statuses = ['pending','confirmed','completed','cancelled'];
        foreach ($patients as $index => $patient) {
            $profileId = $profileIds[$index % max(1, count($profileIds))] ?? null;
            $chamberId = $chamberIds[$index % max(1, count($chamberIds))] ?? null;
            $doctorId = $doctorUsers[$index % 2]['id'];
            if (!$profileId) continue;
            $status = $statuses[$index];
            $key = 'demo-appointment:' . ($index + 1);
            $find = $db->prepare('SELECT id,is_demo FROM appointments WHERE idempotency_key=:key LIMIT 1');
            $find->execute([':key'=>$key]);
            $found = $find->fetch(PDO::FETCH_ASSOC);
            if ($found) {
                if (!(int) ($found['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real appointment.');
                $apptId = (int) $found['id'];
                $db->prepare(
                    'UPDATE appointments SET status=:status,doctor_id=:doctor_id,doctor_profile_id=:profile_id,chamber_id=:chamber_id,is_demo=1,updated_at=NOW() WHERE id=:id'
                )->execute([':status'=>$status,':doctor_id'=>$doctorId,':profile_id'=>$profileId,':chamber_id'=>$chamberId,':id'=>$apptId]);
            } else {
                $db->prepare(
                    'INSERT INTO appointments (patient_id,doctor_id,doctor_profile_id,chamber_id,appointment_date,appointment_time,status,idempotency_key,chief_complaint,booking_source,is_demo)
                     VALUES (:patient_id,:doctor_id,:profile_id,:chamber_id,DATE_ADD(CURRENT_DATE, INTERVAL :days DAY),"10:30",:status,:key,"Synthetic DEMO consultation","staff",1)'
                )->execute([
                    ':patient_id'=>$patient['id'],':doctor_id'=>$doctorId,':profile_id'=>$profileId,':chamber_id'=>$chamberId,
                    ':days'=>($index+1)*7,':status'=>$status,':key'=>$key,
                ]);
                $apptId = (int) $db->lastInsertId();
                $created++;
            }
            markDemo($db, 'appointments', $apptId, $key);
        }

        // Published and draft educational videos.
        if (tableExists($db, 'learning_videos')) {
            foreach ([1,2] as $n) {
                $youtube = 'DEMOYOUTUBE' . $n;
                $stmt = $db->prepare('SELECT id,is_demo FROM learning_videos WHERE youtube_video_id=:id LIMIT 1');
                $stmt->execute([':id'=>$youtube]);
                $found = $stmt->fetch(PDO::FETCH_ASSOC);
                if ($found) {
                    if (!(int) ($found['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite real learning content.');
                    $id = (int) $found['id'];
                    $db->prepare('UPDATE learning_videos SET is_published=:published,publication_status=:publication,is_demo=1,updated_at=NOW() WHERE id=:id')
                        ->execute([':published'=>$n===1?1:0,':publication'=>$n===1?'published':'draft',':id'=>$id]);
                } else {
                    $db->prepare(
                        'INSERT INTO learning_videos (title,description,category,youtube_video_id,youtube_url,access_type,is_published,publication_status,is_demo)
                         VALUES (:title,"Synthetic DEMO educational content.","Demo Education",:video,:url,"free",:published,:publication,1)'
                    )->execute([
                        ':title'=>"DEMO Education Video {$n}",':video'=>$youtube,':url'=>'https://example.invalid/demo-'.$n,
                        ':published'=>$n===1?1:0,':publication'=>$n===1?'published':'draft',
                    ]);
                    $id = (int) $db->lastInsertId();
                    $created++;
                }
                markDemo($db, 'learning_videos', $id, 'learning-video:' . $n);
            }
        }

        // Synthetic financial records for the accountant role.
        if (tableExists($db, 'invoices')) {
            foreach ($patients as $index => $patient) {
                $number = 'DEMO-INV-' . ($index + 1);
                $accountant = $staffUsers[2]['id'] ?? null;
                $stmt = $db->prepare('SELECT id,is_demo FROM invoices WHERE invoice_number=:number LIMIT 1');
                $stmt->execute([':number'=>$number]);
                $found = $stmt->fetch(PDO::FETCH_ASSOC);
                if ($found) {
                    if (!(int) ($found['is_demo'] ?? 0)) throw new RuntimeException('Refusing to overwrite a real invoice.');
                    $id = (int) $found['id'];
                    $db->prepare('UPDATE invoices SET status=:status,is_demo=1,updated_at=NOW() WHERE id=:id')
                        ->execute([':status'=>$index===0?'paid':'pending',':id'=>$id]);
                } else {
                    $db->prepare(
                        'INSERT INTO invoices (patient_id,invoice_number,invoice_date,due_date,subtotal,total,paid_amount,due_amount,status,source_module,created_by,is_demo)
                         VALUES (:patient_id,:number,CURRENT_DATE,DATE_ADD(CURRENT_DATE,INTERVAL 7 DAY),:amount,:amount,:paid,:due,:status,"demo",:created_by,1)'
                    )->execute([
                        ':patient_id'=>$patient['id'],':number'=>$number,':amount'=>1500.00+$index*500,
                        ':paid'=>$index===0?(1500.00+$index*500):0.00,':due'=>$index===0?0.00:(1500.00+$index*500),
                        ':status'=>$index===0?'paid':'pending',':created_by'=>$accountant,
                    ]);
                    $id = (int) $db->lastInsertId();
                    $created++;
                }
                markDemo($db, 'invoices', $id, 'invoice:' . $number);
            }
        }

        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        $db->prepare(
            'UPDATE demo_seed_runs SET status="failed",error_summary=:error,finished_at=NOW() WHERE id=:id'
        )->execute([':error'=>substr($e->getMessage(),0,4000),':id'=>$runId]);
        throw $e;
    }

    $credentialStatus = 'not_generated';
    $credentialError = null;
    try {
        $path = credentialPath();
        if (!is_file($path)) {
            $directory = dirname($path);
            if (!is_dir($directory) && !@mkdir($directory,0750,true)) throw new RuntimeException('Credential directory is not writable.');
            $lines = [
                'DEMO VERSION LOGIN CREDENTIALS',
                'Application Demo URL: ' . DEMO_APP_URL,
                'Login Page URLs:',
                '- Administrator / Staff / Doctor: ' . rtrim(DEMO_APP_URL,'/') . '/',
                '- Patient: ' . rtrim(DEMO_APP_URL,'/') . '/',
                '- Classroom: ' . rtrim(DEMO_APP_URL,'/') . '/PublicClassroom',
                '',
                'All accounts are synthetic and approved for DEMO use only.',
                '',
            ];
            foreach ($accounts as $account) {
                $lines[] = 'User ID: ' . $account['user_id'];
                $lines[] = 'Email: ' . ($account['email'] ?? 'Not required');
                $lines[] = 'Phone: ' . ($account['phone'] ?? 'Not required');
                $lines[] = 'Role: ' . ($account['role'] ?? ucfirst((string)($account['category'] ?? 'Staff')));
                $lines[] = 'Display Name: ' . $account['name'];
                $lines[] = 'Temporary Password: ' . $account['password'];
                $lines[] = 'Account Creation Status: ' . (!empty($account['updated']) ? 'verified existing demo account' : 'created and verified');
                $lines[] = 'First Login Instructions: Change the temporary password if password rotation is available.';
                $lines[] = '';
            }
            $temp = $path . '.tmp-' . getmypid();
            $bytes = file_put_contents($temp, implode("\n",$lines) . "\n", LOCK_EX);
            if ($bytes === false) throw new RuntimeException('Credential file could not be written.');
            if (!@chmod($temp,0600)) throw new RuntimeException('Credential file permissions could not be restricted.');
            if (!@rename($temp,$path)) throw new RuntimeException('Credential file could not be installed.');
        } else {
            if (!@chmod($path,0600)) throw new RuntimeException('Existing credential file permissions could not be restricted.');
        }
        $credentialStatus = 'generated';
    } catch (Throwable $e) {
        $credentialStatus = 'failed';
        $credentialError = $e->getMessage();
    }

    $db->prepare(
        'UPDATE demo_seed_runs SET status=:status,records_created=:created,records_updated=:updated,
         credential_file_status=:credential_status,error_summary=:error_summary,finished_at=NOW() WHERE id=:id'
    )->execute([
        ':status'=>$credentialError ? 'credential_failed':'success',
        ':created'=>$created, ':updated'=>$updated, ':credential_status'=>$credentialStatus,
        ':error_summary'=>$credentialError, ':id'=>$runId,
    ]);

    if ($credentialError) throw new RuntimeException('Accounts may have been seeded, but credential file generation failed: ' . $credentialError);

    return ['accounts'=>(count($accounts)), 'records_created'=>$created, 'records_updated'=>$updated,
            'credential_file'=>$credentialStatus === 'generated' ? $path : credentialPath()];
}

function resetDemo(PDO $db): array {
    ensureDemoSchema($db);
    $runStmt = $db->prepare(
        'INSERT INTO demo_seed_runs (action,status,executed_by,started_at) VALUES ("reset","running","cli",NOW())'
    );
    $runStmt->execute();
    $runId = (int) $db->lastInsertId();
    $allowed = [
        'admin_accounts','users','patients','patient_login','doctor_profiles','doctor_chambers','staff_profiles',
        'appointments','classroom_courses','learning_videos','testimonials','invoices','payments','notifications'
    ];
    $deleted = 0;
    try {
        $db->beginTransaction();
        $rows = $db->query(
            'SELECT table_name,record_id FROM demo_markers
             WHERE table_name IN (' . implode(',', array_fill(0,count($allowed),'?')) . ')
             ORDER BY id DESC'
        );
        $rows->execute($allowed);
        $markers = $rows->fetchAll(PDO::FETCH_ASSOC);
        foreach ($markers as $marker) {
            $table = $marker['table_name'];
            if (!in_array($table,$allowed,true) || !tableExists($db,$table)) continue;
            if (!columnExists($db,$table,'is_demo')) continue;
            $delete = $db->prepare("DELETE FROM `$table` WHERE id=:id AND is_demo=1");
            $delete->execute([':id'=>(int)$marker['record_id']]);
            $deleted += $delete->rowCount();
        }
        $db->exec('DELETE FROM demo_markers');
        $db->commit();
        $db->prepare(
            'UPDATE demo_seed_runs SET status="success",records_created=0,records_updated=:deleted,finished_at=NOW() WHERE id=:id'
        )->execute([':deleted'=>$deleted,':id'=>$runId]);
        return ['deleted_records'=>$deleted];
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        $db->prepare('UPDATE demo_seed_runs SET status="failed",error_summary=:error,finished_at=NOW() WHERE id=:id')
            ->execute([':error'=>substr($e->getMessage(),0,4000),':id'=>$runId]);
        throw $e;
    }
}

function status(PDO $db): array {
    ensureDemoSchema($db);
    $counts = [];
    foreach (['admin_accounts','users','patients','doctor_profiles','doctor_chambers','staff_profiles','appointments','classroom_courses','learning_videos','testimonials','invoices','payments','notifications'] as $table) {
        if (!tableExists($db,$table) || !columnExists($db,$table,'is_demo')) continue;
        $counts[$table] = (int) $db->query("SELECT COUNT(*) FROM `$table` WHERE is_demo=1")->fetchColumn();
    }
    $roleCounts = [];
    if (tableExists($db,'users') && columnExists($db,'users','is_demo')) {
        $roleCounts = $db->query(
            'SELECT role,COUNT(*) AS count FROM users WHERE is_demo=1 GROUP BY role'
        )->fetchAll(PDO::FETCH_KEY_PAIR);
    }
    $last = $db->query('SELECT * FROM demo_seed_runs ORDER BY id DESC LIMIT 1')->fetch(PDO::FETCH_ASSOC) ?: null;
    return [
        'demo_mode'=>DEMO_MODE,
        'accounts_by_role'=>$roleCounts,
        'record_counts'=>$counts,
        'last_run'=>$last,
        'credential_file'=>[
            'path'=>credentialPath(),
            'exists'=>is_file(credentialPath()),
            'mode'=>is_file(credentialPath()) ? substr(sprintf('%o', fileperms(credentialPath()) & 0777), -4) : null,
        ],
    ];
}

try {
    switch ($action) {
        case 'seed':
            $result = seed($db);
            echo json_encode(['success'=>true,'result'=>$result], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
            break;
        case 'reset':
            $result = resetDemo($db);
            echo json_encode(['success'=>true,'result'=>$result], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
            break;
        case 'status':
            echo json_encode(['success'=>true,'result'=>status($db)], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
            break;
        default:
            fwrite(STDERR, "Unknown action. Use seed, reset, or status.\n");
            exit(1);
    }
} catch (Throwable $e) {
    fwrite(STDERR, 'Demo operation failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
