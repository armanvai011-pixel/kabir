<?php

require_once __DIR__ . '/common.php';
require_once __DIR__ . '/../frontpage/storage.php';

handleCors();
requireMethod('GET');

try {
    $db = Database::getInstance();
    $published = publicContentDocument($db, 'about', 'published');
    if (!$published) {
        $legacy = loadFrontPageContent($db)['siteConfig']['aboutSection'] ?? [];
        $published = [
            'revision' => 0,
            'content' => is_array($legacy) ? $legacy : [],
            'published_at' => null,
        ];
    }
    successResponse([
        'about' => $published['content'],
        'revision' => $published['revision'],
        'published_at' => $published['published_at'],
    ], 'Published About content retrieved');
} catch (Throwable $e) {
    error_log('Public About content error: ' . $e->getMessage());
    errorResponse('Could not load About content.', 500);
}
