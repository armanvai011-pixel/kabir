<?php

require_once __DIR__ . '/common.php';

handleCors();
requireMethod('GET');

try {
    $db = Database::getInstance();
    $published = publicContentDocument($db, 'clinic_page', 'published');
    if (!$published) {
        successResponse(['page' => null, 'revision' => 0], 'No published clinic page');
    }
    successResponse([
        'page' => $published['content'],
        'revision' => $published['revision'],
        'published_at' => $published['published_at'],
    ], 'Published clinic page retrieved');
} catch (Throwable $e) {
    error_log('Public clinic page error: ' . $e->getMessage());
    errorResponse('Could not load the clinic page.', 500);
}
