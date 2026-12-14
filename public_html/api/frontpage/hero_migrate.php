<?php

require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';

handleCors();
requireMethod('POST');
$user = requireRole(['super_admin', 'system_admin', 'admin', 'administrator']);
requireCsrfToken();

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $sql = file_get_contents(__DIR__ . '/hero_migration.sql');
    if (!is_string($sql) || trim($sql) === '') {
        throw new RuntimeException('Hero migration SQL is unavailable.');
    }
    foreach (array_filter(array_map('trim', preg_split('/;\s*(?:\r?\n|$)/', $sql) ?: [])) as $statement) {
        if ($statement !== '' && !str_starts_with($statement, '--')) {
            $db->exec($statement);
        }
    }
    $db->commit();
    successResponse(['migrated' => true], 'Hero schema migration completed.');
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log('Hero migration failed: ' . $e->getMessage());
    errorResponse('Hero schema migration failed.', 500);
}
