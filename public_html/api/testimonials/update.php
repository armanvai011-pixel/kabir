<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$admin = testimonialAdmin();
testimonialRequirePermission($admin, 'edit_testimonials');
requireCsrfToken();
$input = getJsonInput();
$id = (int) ($input['id'] ?? 0);
if ($id < 1) errorResponse('A valid testimonial ID is required.', 422);
$text = testimonialText((string) ($input['testimonial_text'] ?? $input['quote'] ?? ''), 10000, true);
$rating = (int) ($input['rating'] ?? 5);
if ($rating < 1 || $rating > 5) errorResponse('Rating must be between 1 and 5.', 422);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $find = $db->prepare('SELECT * FROM testimonials WHERE id=:id AND deleted_at IS NULL FOR UPDATE');
    $find->execute([':id' => $id]);
    $old = $find->fetch(PDO::FETCH_ASSOC);
    if (!$old) errorResponse('Testimonial not found.', 404);
    $newTextBn = testimonialText((string) ($input['testimonial_text_bn'] ?? $input['quoteBn'] ?? ''), 10000);
    $newDisplayName = testimonialText((string) ($input['display_name'] ?? $input['patientName'] ?? ''), 255);
    $newDisplayNameBn = testimonialText((string) ($input['display_name_bn'] ?? ''), 255);
    $newAnonymous = filter_var($input['is_anonymous'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
    $meaningfulChange = $old['testimonial_text'] !== $text
        || (string) ($old['testimonial_text_bn'] ?? '') !== $newTextBn
        || (int) $old['rating'] !== $rating
        || (string) ($old['display_name'] ?? '') !== $newDisplayName
        || (string) ($old['display_name_bn'] ?? '') !== $newDisplayNameBn
        || (int) ($old['is_anonymous'] ?? 0) !== $newAnonymous;
    $newStatus = $old['status'];
    $isPublished = (int) ($old['is_published'] ?? 0);
    if ($meaningfulChange && in_array($old['status'], ['approved', 'published'], true)) {
        $newStatus = 'pending';
        $isPublished = 0;
    }
    $consentStatus = (string) ($input['consent_status'] ?? $old['consent_status']);
    if (!in_array($consentStatus, ['not_requested','pending','granted','withdrawn'], true)) errorResponse('Invalid consent status.', 422);
    if ($consentStatus === 'withdrawn') {
        $isPublished = 0;
    }
    $stmt = $db->prepare(
        "UPDATE testimonials SET
            patient_name=:patient_name, patient_name_bn=:patient_name_bn,
            display_name=:display_name, display_name_bn=:display_name_bn, is_anonymous=:is_anonymous,
            testimonial_text=:text, testimonial_text_bn=:text_bn, rating=:rating,
            testimonial_date=:date, consent_status=:consent_status,
            consent_at=:consent_at, consent_method=:consent_method, internal_notes=:notes,
            consent_withdrawn_at=CASE WHEN :consent_status_reset='withdrawn' THEN COALESCE(consent_withdrawn_at,NOW()) ELSE consent_withdrawn_at END,
            status=:status, is_published=:is_published,
            published_at=CASE WHEN :is_published_reset=1 AND consent_status='granted' THEN COALESCE(published_at,NOW()) ELSE NULL END,
            updated_by=:user_id, updated_at=NOW()
         WHERE id=:id"
    );
    $date = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) ($input['testimonial_date'] ?? $input['date'] ?? ''))
        ? (string) ($input['testimonial_date'] ?? $input['date'])
        : null;
    $consentAt = preg_match('/^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}:\d{2})?$/', (string) ($input['consent_at'] ?? ''))
        ? str_replace('T', ' ', (string) $input['consent_at'])
        : ($old['consent_at'] ?? null);
    $stmt->execute([
        ':patient_name' => testimonialText((string) ($input['patient_name'] ?? $input['patientName'] ?? ''), 255),
        ':patient_name_bn' => testimonialText((string) ($input['patient_name_bn'] ?? $input['patientNameBn'] ?? ''), 255),
        ':display_name' => testimonialText((string) ($input['display_name'] ?? $input['patientName'] ?? ''), 255),
        ':display_name_bn' => testimonialText((string) ($input['display_name_bn'] ?? ''), 255),
        ':is_anonymous' => filter_var($input['is_anonymous'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0,
        ':text' => $text,
        ':text_bn' => testimonialText((string) ($input['testimonial_text_bn'] ?? $input['quoteBn'] ?? ''), 10000),
        ':rating' => $rating,
        ':date' => $date,
        ':consent_status' => $consentStatus,
        ':consent_status_reset' => $consentStatus,
        ':consent_at' => $consentAt,
        ':consent_method' => testimonialText((string) ($input['consent_method'] ?? $old['consent_method'] ?? ''), 100),
        ':notes' => testimonialText((string) ($input['internal_notes'] ?? $old['internal_notes'] ?? ''), 5000),
        ':status' => $newStatus,
        ':is_published_reset' => $isPublished,
        ':is_published' => $isPublished,
        ':user_id' => (int) $admin['id'],
        ':id' => $id,
    ]);
    if ($meaningfulChange && in_array($old['status'], ['approved', 'published'], true)) {
        $db->prepare("INSERT INTO testimonial_status_history (testimonial_id, old_status, new_status, reason, changed_by) VALUES (:id,:old_status,'pending','Public content edited; reapproval required',:user)")
            ->execute([':id' => $id, ':old_status' => (string) $old['status'], ':user' => (int) $admin['id']]);
    }
    testimonialAudit($db, $id, $admin, 'testimonial_update', $old, ['id' => $id, 'status' => $newStatus]);
    $db->commit();
    successResponse(['id' => $id, 'status' => $newStatus], 'Testimonial updated');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Testimonial update failed: ' . $e->getMessage());
    errorResponse('Could not update testimonial.', 500);
}
