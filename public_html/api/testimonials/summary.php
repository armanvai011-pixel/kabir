<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('GET');
$admin = testimonialAdmin();
testimonialRequirePermission($admin, 'view_testimonials');
$db = Database::getInstance();
$summary = [
    'total' => (int) $db->query('SELECT COUNT(*) FROM testimonials WHERE deleted_at IS NULL')->fetchColumn(),
    'published' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE status='approved' AND is_published=1 AND deleted_at IS NULL")->fetchColumn(),
    'approved' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE status='approved' AND is_published=0 AND deleted_at IS NULL")->fetchColumn(),
    'pending' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE status='pending' AND deleted_at IS NULL")->fetchColumn(),
    'draft' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE status='draft' AND deleted_at IS NULL")->fetchColumn(),
    'rejected' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE status='rejected' AND deleted_at IS NULL")->fetchColumn(),
    'archived' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE archived_at IS NOT NULL AND deleted_at IS NULL")->fetchColumn(),
    'trashed' => (int) $db->query("SELECT COUNT(*) FROM testimonials WHERE deleted_at IS NOT NULL")->fetchColumn(),
];
successResponse(['summary' => $summary], 'Testimonial summary retrieved');
