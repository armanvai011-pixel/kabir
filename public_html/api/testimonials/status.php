<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$admin = testimonialAdmin();
requireCsrfToken();
$input = getJsonInput();
$id = (int) ($input['id'] ?? 0);
$action = (string) ($input['action'] ?? '');
if ($id < 1) errorResponse('A valid testimonial ID is required.', 422);
$permissionMap = [
    'submit_review' => 'edit_testimonials',
    'approve' => 'review_testimonials',
    'publish' => 'publish_testimonials',
    'reject' => 'review_testimonials',
    'unpublish' => 'publish_testimonials',
    'withdraw_consent' => 'edit_testimonials',
    'archive' => 'archive_testimonials',
    'trash' => 'delete_testimonials',
];
if (!isset($permissionMap[$action])) errorResponse('Invalid testimonial action.', 422);
testimonialRequirePermission($admin, $permissionMap[$action]);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $find = $db->prepare('SELECT * FROM testimonials WHERE id=:id FOR UPDATE');
    $find->execute([':id' => $id]);
    $old = $find->fetch(PDO::FETCH_ASSOC);
    if (!$old || $old['deleted_at'] !== null) errorResponse('Testimonial not found.', 404);
    $status = $old['status'];
    $isPublished = (int) $old['is_published'];
    $archivedAt = $old['archived_at'];
    $rejectionReason = $old['rejection_reason'];
    $publishedAt = $old['published_at'];
    $publishedBy = $old['published_by'];
    $approvedBy = $old['approved_by'] ?? null;
    $approvedAt = $old['approved_at'] ?? null;

    if ($action === 'submit_review') {
        if (!in_array($status, ['draft', 'rejected'], true)) errorResponse('Only draft or rejected testimonials can be submitted for review.', 409);
        $status = 'pending';
        $isPublished = 0;
        $archivedAt = null;
        $rejectionReason = null;
    }
    if ($action === 'approve') {
        if ($status !== 'pending') errorResponse('Only pending testimonials can be approved.', 409);
        if ($old['consent_status'] !== 'granted') errorResponse('Consent must be granted before approval.', 409);
        $status = 'approved';
        $isPublished = 0;
        $publishedAt = null;
        $publishedBy = null;
        $approvedBy = (int) $admin['id'];
        $approvedAt = date('Y-m-d H:i:s');
    }
    if ($action === 'publish') {
        if ($status !== 'approved') errorResponse('Only approved testimonials can be published.', 409);
        if ($old['consent_status'] !== 'granted') errorResponse('Consent must be granted before publication.', 409);
        $isPublished = 1;
        $publishedAt = date('Y-m-d H:i:s');
        $publishedBy = (int) $admin['id'];
    }
    if ($action === 'reject') {
        if (!in_array($status, ['pending', 'approved'], true)) errorResponse('Only pending or approved testimonials can be rejected.', 409);
        $status = 'rejected';
        $isPublished = 0;
        $publishedAt = null;
        $publishedBy = null;
        $approvedBy = null;
        $approvedAt = null;
        $rejectionReason = testimonialText((string) ($input['reason'] ?? ''), 2000);
        if ($rejectionReason === '') errorResponse('A rejection reason is required.', 422);
    }
    if ($action === 'unpublish') {
        if ($status !== 'approved' && $isPublished !== 1) errorResponse('Only published testimonials can be unpublished.', 409);
        $status = 'approved';
        $isPublished = 0;
        $publishedAt = null;
        $publishedBy = null;
    }
    if ($action === 'archive') {
        if ($old['deleted_at'] !== null) errorResponse('Deleted testimonials cannot be archived.', 409);
        $status = 'archived';
        $isPublished = 0;
        $archivedAt = date('Y-m-d H:i:s');
    }
    if ($action === 'trash') {
        $status = 'trashed';
        $isPublished = 0;
        $stmt = $db->prepare('UPDATE testimonials SET status=:status,is_published=0,deleted_at=NOW(),updated_by=:user_id WHERE id=:id');
        $stmt->execute([':status' => $status, ':user_id' => (int) $admin['id'], ':id' => $id]);
    } elseif ($action === 'withdraw_consent') {
        $stmt = $db->prepare(
            'UPDATE testimonials SET consent_status=\'withdrawn\', consent_withdrawn_at=COALESCE(consent_withdrawn_at,NOW()), is_published=0, updated_by=:user_id WHERE id=:id'
        );
        $stmt->execute([':user_id' => (int) $admin['id'], ':id' => $id]);
        $status = $old['status'];
    } else {
        $stmt = $db->prepare(
            'UPDATE testimonials SET status=:status,is_published=:is_published,archived_at=:archived_at,
             published_at=:published_at,published_by=:published_by,rejection_reason=:rejection_reason,updated_by=:user_id
             ,approved_by=:approved_by,approved_at=:approved_at
             WHERE id=:id'
        );
        $stmt->execute([
            ':status' => $status, ':is_published' => $isPublished,
            ':archived_at' => $archivedAt, ':published_at' => $publishedAt,
            ':published_by' => $publishedBy, ':rejection_reason' => $rejectionReason,
            ':approved_by' => $approvedBy, ':approved_at' => $approvedAt,
            ':user_id' => (int) $admin['id'], ':id' => $id,
        ]);
    }
    $historyReason = match ($action) {
        'approve' => 'Approved by administrator',
        'publish' => 'Published after approval and consent',
        'unpublish' => 'Unpublished by administrator',
        'reject' => $rejectionReason,
        'withdraw_consent' => 'Publication consent withdrawn',
        'archive' => 'Archived by administrator',
        'trash' => 'Moved to trash',
        'submit_review' => 'Submitted for review',
        default => trim((string) ($input['reason'] ?? '')),
    };
    $db->prepare(
        "INSERT INTO testimonial_status_history (testimonial_id, old_status, new_status, reason, changed_by)
         VALUES (:id,:old_status,:new_status,:reason,:user_id)"
    )->execute([
        ':id' => $id, ':old_status' => $old['status'], ':new_status' => $status,
        ':reason' => $historyReason, ':user_id' => (int) $admin['id'],
    ]);
    testimonialAudit($db, $id, $admin, 'testimonial_' . $action, ['status' => $old['status']], ['status' => $status]);
    $db->commit();
    successResponse(['id' => $id, 'status' => $status], 'Testimonial status updated');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Testimonial status update failed: ' . $e->getMessage());
    errorResponse($e instanceof RuntimeException ? $e->getMessage() : 'Could not update testimonial status.', 500);
}
