<?php
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$user = publicNavigationAdmin();
$db = Database::getInstance();
$sql = file_get_contents(__DIR__ . '/migration.sql');
if ($sql === false) errorResponse('Navigation migration file is unavailable.', 500);
$db->beginTransaction();
foreach (preg_split('/;\s*(?:\r?\n|$)/', $sql) as $statement) {
    $statement = trim($statement);
    if ($statement === '') continue;
    $db->exec($statement);
}
ensureInitialPublishedNavigationVersion($db, (int)$user['id']);
$db->commit();
successResponse(['migrated'=>true], 'Public navigation draft/published schema is ready.');
