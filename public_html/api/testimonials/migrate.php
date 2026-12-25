<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';

handleCors();
requireMethod('POST');
requireAdmin();
requireCsrfToken();

$db = Database::getInstance();
$db->exec(
    "CREATE TABLE IF NOT EXISTS testimonials (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        legacy_id VARCHAR(191) NULL,
        patient_name VARCHAR(255) NULL,
        patient_name_bn VARCHAR(255) NULL,
        display_name VARCHAR(255) NULL,
        display_name_bn VARCHAR(255) NULL,
        is_anonymous TINYINT(1) NOT NULL DEFAULT 0,
        testimonial_text TEXT NOT NULL,
        testimonial_text_bn TEXT NULL,
        rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
        testimonial_date DATE NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'draft',
        consent_status VARCHAR(32) NOT NULL DEFAULT 'not_requested',
        consent_at DATETIME NULL,
        consent_withdrawn_at DATETIME NULL,
        consent_method VARCHAR(100) NULL,
        submission_source VARCHAR(32) NOT NULL DEFAULT 'admin',
        submitter_user_id BIGINT UNSIGNED NULL,
        internal_notes TEXT NULL,
        rejection_reason TEXT NULL,
        approved_by BIGINT UNSIGNED NULL,
        approved_at DATETIME NULL,
        is_published TINYINT(1) NOT NULL DEFAULT 0,
        published_at DATETIME NULL,
        published_by BIGINT UNSIGNED NULL,
        archived_at DATETIME NULL,
        deleted_at DATETIME NULL,
        created_by BIGINT UNSIGNED NULL,
        updated_by BIGINT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY ux_testimonials_legacy_id (legacy_id),
        KEY ix_testimonials_public (status, is_published, consent_status, deleted_at, archived_at),
        KEY ix_testimonials_status (status, created_at),
        CONSTRAINT chk_testimonials_rating CHECK (rating BETWEEN 1 AND 5)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
);

$db->exec(
    "CREATE TABLE IF NOT EXISTS testimonial_status_history (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        testimonial_id BIGINT UNSIGNED NOT NULL,
        old_status VARCHAR(32) NULL,
        new_status VARCHAR(32) NOT NULL,
        reason TEXT NULL,
        changed_by BIGINT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY ix_testimonial_status_history (testimonial_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
);

$columns = $db->query("SHOW COLUMNS FROM testimonials")->fetchAll(PDO::FETCH_COLUMN);
if (!in_array('consent_withdrawn_at', $columns, true)) {
    $db->exec("ALTER TABLE testimonials ADD COLUMN consent_withdrawn_at DATETIME NULL AFTER consent_at");
}
if (!in_array('submission_source', $columns, true)) {
    $db->exec("ALTER TABLE testimonials ADD COLUMN submission_source VARCHAR(32) NOT NULL DEFAULT 'admin' AFTER consent_method");
}
if (!in_array('submitter_user_id', $columns, true)) {
    $db->exec("ALTER TABLE testimonials ADD COLUMN submitter_user_id BIGINT UNSIGNED NULL AFTER created_by");
}

// Normalize legacy published state without granting missing consent or publishing.
$db->exec(
    "UPDATE testimonials
     SET status='approved', is_published=0
     WHERE status='published' AND consent_status <> 'granted'"
);
$db->exec(
    "UPDATE testimonials
     SET status='approved'
     WHERE status='published'"
);

$configStmt = $db->prepare(
    "SELECT value FROM user_preferences WHERE pref_key = 'site_config' LIMIT 1"
);
$migrated = 0;
$skipped = 0;
try {
    $configStmt->execute();
    $row = $configStmt->fetch();
    $config = $row ? json_decode((string) $row['value'], true) : null;
    $legacy = is_array($config) ? ($config['testimonialsSection']['testimonials'] ?? []) : [];
    $insert = $db->prepare(
        "INSERT IGNORE INTO testimonials
            (legacy_id, patient_name, display_name, is_anonymous, testimonial_text, testimonial_text_bn,
             rating, testimonial_date, status, consent_status, is_published)
         VALUES (:legacy_id, :patient_name, :display_name, :is_anonymous, :text, :text_bn,
             :rating, :date, 'draft', 'pending', 0)"
    );
    foreach (is_array($legacy) ? $legacy : [] as $index => $item) {
        if (!is_array($item)) continue;
        $legacyId = (string) ($item['id'] ?? ('legacy-' . $index));
        $text = trim((string) ($item['quote'] ?? ''));
        if ($text === '') {
            $skipped++;
            continue;
        }
        $rating = max(1, min(5, (int) ($item['rating'] ?? 5)));
        $date = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) ($item['date'] ?? ''))
            ? (string) $item['date']
            : null;
        $name = trim((string) ($item['patientName'] ?? ''));
        $insert->execute([
            ':legacy_id' => mb_substr($legacyId, 0, 191),
            ':patient_name' => mb_substr($name, 0, 255),
            ':display_name' => mb_substr($name !== '' ? $name : 'Verified Patient', 0, 255),
            ':is_anonymous' => $name === '' ? 1 : 0,
            ':text' => mb_substr($text, 0, 10000),
            ':text_bn' => mb_substr((string) ($item['quoteBn'] ?? ''), 0, 10000),
            ':rating' => $rating,
            ':date' => $date,
        ]);
        if ($insert->rowCount() > 0) $migrated++;
        else $skipped++;
    }
} catch (Throwable $e) {
    error_log('Testimonial legacy migration preparation failed: ' . $e->getMessage());
}

successResponse([
    'migrated' => $migrated,
    'skipped_existing_or_empty' => $skipped,
], 'Testimonial database migration completed');
