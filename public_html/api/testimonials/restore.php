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
$db->beginTransaction();
$find = $db->prepare('SELECT status FROM testimonials WHERE id=:id AND deleted_at IS NOT NULL FOR UPDATE');
$find->execute([':id' => $id]);
$old = $find->fetch(PDO::FETCH_ASSOC);
if (!$old) errorResponse('Only trashed testimonials can be restored.', 409);
$stmt = $db->prepare("UPDATE testimonials SET status='draft',is_published=0,deleted_at=NULL,archived_at=NULL,updated_by=:user_id WHERE id=:id");
$stmt->execute([':user_id' => (int) $admin['id'], ':id' => $id]);
$db->prepare(
    "INSERT INTO testimonial_status_history (testimonial_id, old_status, new_status, reason, changed_by)
     VALUES (:id,:old_status,'draft','Restored from trash',:user_id)"
)->execute([':id' => $id, ':old_status' => $old['status'], ':user_id' => (int) $admin['id']]);
testimonialAudit($db, $id, $admin, 'testimonial_restore', ['status' => 'trashed'], ['status' => 'draft']);
$db->commit();
successResponse(['id' => $id, 'status' => 'draft'], 'Testimonial restored');
