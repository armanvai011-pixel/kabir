<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
requireCsrfToken();

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 32768) {
    errorResponse('The submission is too large.', 413);
}

$input = getJsonInput();
checkRateLimit('testimonial_public_' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 5, 600);

if (trim((string) ($input['website'] ?? '')) !== '') {
    errorResponse('The review could not be submitted.', 422);
}
if (($input['consent'] ?? false) !== true) {
    errorResponse('Explicit publication consent is required.', 422);
}

$displayName = testimonialText((string) ($input['display_name'] ?? $input['name'] ?? ''), 255);
if ($displayName === '' && !filter_var($input['is_anonymous'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
    errorResponse('A display name or anonymous display selection is required.', 422);
}
$displayNameBn = testimonialText((string) ($input['display_name_bn'] ?? $input['name_bn'] ?? ''), 255);
$text = testimonialText((string) ($input['testimonial_text'] ?? $input['review_text'] ?? $input['quote'] ?? ''), 5000, true);
$textBn = testimonialText((string) ($input['testimonial_text_bn'] ?? $input['review_text_bn'] ?? $input['quoteBn'] ?? ''), 5000);
$rating = filter_var($input['rating'] ?? null, FILTER_VALIDATE_INT);
if ($rating === false || $rating < 1 || $rating > 5) {
    errorResponse('Rating must be between 1 and 5.', 422);
}
$isAnonymous = filter_var($input['is_anonymous'] ?? false, FILTER_VALIDATE_BOOLEAN);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $stmt = $db->prepare(
        "INSERT INTO testimonials
            (patient_name, patient_name_bn, display_name, display_name_bn, is_anonymous,
             testimonial_text, testimonial_text_bn, rating, testimonial_date, status,
             consent_status, consent_at, consent_method, submission_source,
             is_published, created_at, updated_at)
         VALUES
            (:patient_name, :patient_name_bn, :display_name, :display_name_bn, :is_anonymous,
             :text, :text_bn, :rating, CURDATE(), 'pending',
             'granted', NOW(), 'explicit_public_form', 'public',
             0, NOW(), NOW())"
    );
    $stmt->execute([
        ':patient_name' => $isAnonymous ? '' : mb_substr($displayName, 0, 255),
        ':patient_name_bn' => $isAnonymous ? '' : mb_substr($displayNameBn, 0, 255),
        ':display_name' => $isAnonymous ? '' : mb_substr($displayName, 0, 255),
        ':display_name_bn' => $isAnonymous ? '' : mb_substr($displayNameBn, 0, 255),
        ':is_anonymous' => $isAnonymous ? 1 : 0,
        ':text' => $text,
        ':text_bn' => $textBn,
        ':rating' => (int) $rating,
    ]);
    $id = (int) $db->lastInsertId();
    $db->prepare(
        "INSERT INTO testimonial_status_history
            (testimonial_id, old_status, new_status, reason, changed_by)
         VALUES (:id, NULL, 'pending', 'Public website submission', NULL)"
    )->execute([':id' => $id]);
    $db->commit();
    successResponse(['id' => $id, 'status' => 'pending'], 'Your review was submitted for administrator approval.');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Public testimonial submission failed: ' . $e->getMessage());
    errorResponse('Could not submit the review. Please try again.', 500);
}
