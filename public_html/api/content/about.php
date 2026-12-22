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
        $legacy = is_array($legacy) ? $legacy : [];
        $fallback = [
            'visible'=>(bool)($legacy['visible'] ?? false),
            'clinicNameEn'=>(string)($legacy['clinicNameEn'] ?? ''),
            'clinicNameBn'=>(string)($legacy['clinicNameBn'] ?? ''),
            'descriptionEn'=>(string)($legacy['descriptionEn'] ?? ''),
            'descriptionBn'=>(string)($legacy['descriptionBn'] ?? ''),
            'yearsExperience'=>(int)($legacy['yearsExperience'] ?? 0),
            'patientCount'=>(string)($legacy['patientCount'] ?? ''),
            'doctorCount'=>(int)($legacy['doctorCount'] ?? 0),
            'specialties'=>is_array($legacy['specialties'] ?? null) ? array_values($legacy['specialties']) : [],
            'specialtiesBn'=>is_array($legacy['specialtiesBn'] ?? null) ? array_values($legacy['specialtiesBn']) : [],
            'affiliations'=>is_array($legacy['affiliations'] ?? null) ? array_values($legacy['affiliations']) : [],
            'affiliationsBn'=>is_array($legacy['affiliationsBn'] ?? null) ? array_values($legacy['affiliationsBn']) : [],
            'homepageGalleryVisible'=>(bool)($legacy['homepageGalleryVisible'] ?? false),
            'homepageGalleryImageIds'=>is_array($legacy['homepageGalleryImageIds'] ?? null) ? array_values(array_map('intval',$legacy['homepageGalleryImageIds'])) : [],
        ];
        $published = [
            'revision' => 0,
            'content' => $fallback,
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
