<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$admin = testimonialAdmin();
testimonialRequirePermission($admin, 'delete_testimonials');
requireCsrfToken();
$id = (int) (getJsonInput()['id'] ?? 0);
if ($id < 1) errorResponse('A valid testimonial ID is required.', 422);
$db = Database::getInstance();
$find = $db->prepare('SELECT status FROM testimonials WHERE id=:id AND deleted_at IS NULL FOR UPDATE');
$find->execute([':id' => $id]);
$old = $find->fetch(PDO::FETCH_ASSOC);
if (!$old) errorResponse('Testimonial not found.', 404);
$db->beginTransaction();
$db->prepare("UPDATE testimonials SET status='trashed',is_published=0,deleted_at=NOW(),updated_by=:user_id WHERE id=:id AND deleted_at IS NULL")
    ->execute([':user_id' => (int) $admin['id'], ':id' => $id]);
$db->prepare(
    "INSERT INTO testimonial_status_history (testimonial_id, old_status, new_status, reason, changed_by)
     VALUES (:id,:old_status,'trashed','Moved to trash',:user_id)"
)->execute([':id' => $id, ':old_status' => $old['status'], ':user_id' => (int) $admin['id']]);
testimonialAudit($db, $id, $admin, 'testimonial_trash', null, ['status' => 'trashed']);
$db->commit();
successResponse(['id' => $id], 'Testimonial moved to trash');
