<?php
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';

function publicNavigationAdmin(): array {
    return requirePermission('manage_homepage_content');
}

function publicNavigationDefaults(): array {
    return [
        ['home','Home','হোম','section','top',1,1,1,1],
        ['about_clinic','About the Clinic','ক্লিনিক সম্পর্কে','internal','/clinic',2,1,1,1],
        ['our_doctors','Our Doctors','আমাদের ডাক্তারবৃন্দ','section','doctors-section',3,1,1,1],
        ['chambers','Chambers','চেম্বার','section','chamber',4,1,1,1],
        ['appointments','Appointments','অ্যাপয়েন্টমেন্ট','section','appointments',5,1,1,1],
        ['patient_education','Patient Education','রোগী শিক্ষা','section','patient-education',6,1,1,1],
        ['classroom','Classroom','ক্লাসরুম','section','classroom',7,1,1,1],
        ['contact_emergency','Contact / Emergency','যোগাযোগ / জরুরি','section','contact-emergency',8,1,1,1],
    ];
}

function publicNavigationSettingsDefaults(): array {
    return [
        'appointment_enabled' => '1',
        'appointment_label_en' => 'Book Appointment',
        'appointment_label_bn' => 'অ্যাপয়েন্টমেন্ট নিন',
        'appointment_url' => '#appointments',
        'emergency_enabled' => '1',
        'emergency_label_en' => 'Emergency',
        'emergency_label_bn' => 'জরুরি',
        'emergency_phone' => '',
        'emergency_whatsapp' => '',
        'staff_login_enabled' => '1',
        'staff_login_label_en' => 'Staff Login',
        'staff_login_label_bn' => 'স্টাফ লগইন',
        'staff_login_url' => '/login',
        'admin_login_enabled' => '0',
        'admin_login_label_en' => 'Admin Login',
        'admin_login_label_bn' => 'অ্যাডমিন লগইন',
        'admin_login_url' => '/login?portal=admin',
    ];
}

function publicNavigationSettings(PDO $db): array {
    $settings = publicNavigationSettingsDefaults();
    $rows = $db->query('SELECT setting_key,setting_value FROM public_navigation_settings')->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as $row) {
        if (array_key_exists($row['setting_key'], $settings)) $settings[$row['setting_key']] = (string) $row['setting_value'];
    }

    function ensurePublicNavigationDraft(PDO $db, int $adminId): int {
        $state = $db->query('SELECT draft_revision FROM public_navigation_state WHERE id=1')->fetchColumn();
        if ($state !== false) return (int) $state;

        $db->beginTransaction();
        $draftCount = (int) $db->query('SELECT COUNT(*) FROM public_navigation_draft_items')->fetchColumn();
        if ($draftCount === 0) {
            $copy = $db->prepare('INSERT INTO public_navigation_draft_items
              (menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile)
              VALUES (:key,:en,:bn,:type,:value,:order,:active,:desktop,:mobile)');
            $published = $db->query('SELECT menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile FROM public_navigation_items ORDER BY display_order,id')->fetchAll(PDO::FETCH_ASSOC);
            $source = $published ?: array_map(static fn(array $row): array => [
                'menu_key'=>$row[0],'label_en'=>$row[1],'label_bn'=>$row[2],'destination_type'=>$row[3],
                'destination_value'=>$row[4],'display_order'=>$row[5],'is_active'=>$row[6],
                'show_desktop'=>$row[7],'show_mobile'=>$row[8],
            ], publicNavigationDefaults());
            foreach ($source as $row) {
                $copy->execute([
                    ':key'=>$row['menu_key'], ':en'=>$row['label_en'], ':bn'=>$row['label_bn'], ':type'=>$row['destination_type'],
                    ':value'=>$row['destination_value'], ':order'=>(int)$row['display_order'], ':active'=>(int)$row['is_active'],
                    ':desktop'=>(int)$row['show_desktop'], ':mobile'=>(int)$row['show_mobile'],
                ]);
            }
        }

        $settingCount = (int) $db->query('SELECT COUNT(*) FROM public_navigation_draft_settings')->fetchColumn();
        if ($settingCount === 0) {
            $upsert = $db->prepare('INSERT INTO public_navigation_draft_settings (setting_key,setting_value,updated_by) VALUES (:key,:value,:by)
              ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_by=VALUES(updated_by)');
            foreach (publicNavigationSettingsDefaults() as $key=>$value) {
                $live = $db->prepare('SELECT setting_value FROM public_navigation_settings WHERE setting_key=:key');
                $live->execute([':key'=>$key]);
                $liveValue = $live->fetchColumn();
                $upsert->execute([':key'=>$key, ':value'=>$liveValue !== false ? (string)$liveValue : $value, ':by'=>$adminId]);
            }
        }
        $db->exec('INSERT INTO public_navigation_state (id,draft_revision,published_version_id) VALUES (1,0,NULL) ON DUPLICATE KEY UPDATE draft_revision=draft_revision');
        $db->commit();
        return 0;
    }

    function publicNavigationDraftItems(PDO $db): array {
        return $db->query('SELECT id,menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile,created_at,updated_at FROM public_navigation_draft_items ORDER BY display_order ASC,id ASC')->fetchAll(PDO::FETCH_ASSOC);
    }

    function publicNavigationDraftSettings(PDO $db): array {
        $settings = publicNavigationSettingsDefaults();
        $rows = $db->query('SELECT setting_key,setting_value FROM public_navigation_draft_settings')->fetchAll(PDO::FETCH_ASSOC);
        foreach ($rows as $row) if (array_key_exists($row['setting_key'], $settings)) $settings[$row['setting_key']] = (string)$row['setting_value'];
        return $settings;
    }

    function ensureInitialPublishedNavigationVersion(PDO $db, int $adminId): void {
        $count = (int)$db->query("SELECT COUNT(*) FROM public_navigation_versions WHERE status='published'")->fetchColumn();
        if ($count > 0) return;
        $items = $db->query('SELECT menu_key,label_en,label_bn,destination_type,destination_value,display_order,is_active,show_desktop,show_mobile FROM public_navigation_items ORDER BY display_order ASC,id ASC')->fetchAll(PDO::FETCH_ASSOC);
        $settings = publicNavigationSettings($db);
        $booleans = ['appointment_enabled','emergency_enabled','staff_login_enabled','admin_login_enabled'];
        foreach ($booleans as $key) $settings[$key] = ((int)$settings[$key]) === 1 ? '1' : '0';
        $config = json_encode(['items'=>$items,'settings'=>$settings], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);

        $db->beginTransaction();
        $count = (int)$db->query("SELECT COUNT(*) FROM public_navigation_versions WHERE status='published'")->fetchColumn();
        if ($count === 0) {
            $stmt=$db->prepare('INSERT INTO public_navigation_versions (version_number,configuration_json,status,created_by,published_by,published_at) VALUES (1,:config,:status,:created,:published,NOW())');
            $stmt->execute([':config'=>$config,':status'=>'published',':created'=>$adminId,':published'=>$adminId]);
            $versionId=(int)$db->lastInsertId();
            $db->prepare('UPDATE public_navigation_state SET published_version_id=:id,updated_at=CURRENT_TIMESTAMP WHERE id=1')->execute([':id'=>$versionId]);
        }
        $db->commit();
    }
    return $settings;
}

function validatePublicNavigationDestination(string $type, string $value): void {
    $type = trim($type);
    $value = trim($value);
    if ($value === '') errorResponse('Destination value is required.', 422);
    if ($type === 'section') {
        $allowed = ['top','doctors-section','chamber','appointments','patient-education','classroom','contact-emergency','home','faqs','cv'];
        if (!preg_match('/^[a-zA-Z][a-zA-Z0-9_-]*$/', $value) || !in_array($value, $allowed, true)) {
            errorResponse('Unknown homepage section destination: ' . $value, 422);
        }
        return;
    }
    if ($type === 'internal') {
        $allowed = ['/', '/clinic', '/classroom', '/Appointments', '/MedicalCalculators'];
        if (!str_starts_with($value, '/') || str_starts_with($value, '//') || !in_array($value, $allowed, true)) {
            errorResponse('Invalid or unavailable internal public route.', 422);
        }
        return;
    }
    if ($type === 'external') {
        if (preg_match('/\s/', $value) || !filter_var($value, FILTER_VALIDATE_URL)) errorResponse('Invalid external URL.', 422);
        $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
        if (!in_array($scheme, ['http','https'], true)) errorResponse('External URLs must use HTTP or HTTPS.', 422);
        return;
    }
    errorResponse('Invalid destination type.', 422);
}

function validatePublicNavigationSettings(array $settings): array {
    $defaults = publicNavigationSettingsDefaults();
    $normalized = [];
    foreach ($defaults as $key=>$default) {
        $raw = array_key_exists($key, $settings) ? $settings[$key] : $default;
        if (str_ends_with($key, '_enabled')) {
            $normalized[$key] = filter_var($raw, FILTER_VALIDATE_BOOLEAN) ? '1' : '0';
            continue;
        }
        $value = is_string($raw) ? trim($raw) : '';
        if (str_ends_with($key, '_url')) {
            if ($value !== '' && !preg_match('/^#[a-zA-Z][a-zA-Z0-9_-]*$/', $value)
                && !preg_match('/^\/(?!\/)[A-Za-z0-9_\/?&=%.-]*$/', $value)
                && !preg_match('/^https?:\/\/[^\s]+$/i', $value)) {
                throw new InvalidArgumentException('Invalid navigation URL.');
            }
        }
        if ($key === 'emergency_phone' || $key === 'emergency_whatsapp') {
            if ($value !== '' && !preg_match('/^\+?[0-9]{7,20}$/', $value)) {
                throw new InvalidArgumentException('Invalid emergency telephone number.');
            }
        }
        $normalized[$key] = $value;
    }
    return $normalized;
}
