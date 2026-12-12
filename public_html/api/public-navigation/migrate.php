<?php
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../auth/middleware.php';
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$user = requireAdmin();
$db = Database::getInstance();
ensurePublicNavigationSchema($db);
successResponse(['migrated'=>true], 'Public navigation schema and defaults are ready.');
