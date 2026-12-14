<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();
$input = getJsonInput();

$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['allow_null' => true]]);
if (array_key_exists('id', $input) && ($id === false || ($id !== null && $id < 1))) {
    errorResponse('Invalid announcement ID.', 422);
}
foreach (['title_en', 'message_en'] as $field) {
    if (!isset($input[$field]) || !is_string($input[$field])) errorResponse("{$field} is required.", 422);
}
$titleEn = trim((string) $input['title_en']);
$messageEn = sanitizeAnnouncementHtml((string) $input['message_en']);
$titleBn = trim((string) ($input['title_bn'] ?? ''));
$messageBn = sanitizeAnnouncementHtml((string) ($input['message_bn'] ?? ''));
if ($titleEn === '' || mb_strlen($titleEn) > 255 || $messageEn === '') errorResponse('English title and message are required.', 422);
if (mb_strlen($titleBn) > 255 || mb_strlen($messageBn) > 20000) errorResponse('Bangla content is too long.', 422);

$types = ['general','important','emergency','holiday','appointment','event','medical','custom'];
$styles = ['popup','bar','both'];
$dismissalModes = ['every_visit','session','until_dismissed','until_expiration','after_duration'];
$type = (string) ($input['announcement_type'] ?? 'general');
$style = (string) ($input['display_style'] ?? 'bar');
$dismissalMode = (string) ($input['dismissal_mode'] ?? 'every_visit');
$legacyPublished = filter_var($input['is_published'] ?? false, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
if ($legacyPublished === null) errorResponse('Invalid publication status.', 422);
$status = $input['status'] ?? ($legacyPublished ? 'published' : 'draft');
if (!is_string($status)) errorResponse('Invalid announcement status.', 422);
$published = $status === 'published';
$priority = filter_var($input['priority'] ?? 0, FILTER_VALIDATE_INT);
$displayOrder = filter_var($input['display_order'] ?? 0, FILTER_VALIDATE_INT);
$enabled = filter_var($input['is_enabled'] ?? true, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
$duration = filter_var($input['dismissal_duration'] ?? 24, FILTER_VALIDATE_INT);
if (!in_array($type, $types, true) || !in_array($style, $styles, true) || !in_array($dismissalMode, $dismissalModes, true) || !in_array($status, ['draft', 'published', 'archived'], true)) errorResponse('Invalid announcement option.', 422);
if ($priority === false || $priority < 0 || $priority > 1000 || $displayOrder === false || $displayOrder < 0 || $enabled === null) errorResponse('Invalid status or priority.', 422);
if ($published) $enabled = true;
if ($status === 'archived') $enabled = false;
if ($duration === false || $duration < 1 || $duration > 8760) errorResponse('Dismissal duration must be 1 to 8760 hours.', 422);

$buttonTextEn = trim((string) ($input['button_text_en'] ?? ''));
$buttonTextBn = trim((string) ($input['button_text_bn'] ?? ''));
$buttonUrl = validateAnnouncementUrl($input['button_url'] ?? null);
$imagePath = $input['image_path'] ?? null;
if ($imagePath !== null) {
    if (!is_string($imagePath) || preg_match('~(^|[/.])\.{1,2}(/|$)~', $imagePath)) errorResponse('Invalid image path.', 422);
    if (!str_starts_with($imagePath, '/assets/uploads/announcements/') && !str_starts_with($imagePath, '/public_html/assets/uploads/announcements/')) errorResponse('Image path must use the announcements upload directory.', 422);
}
$startAt = normalizeAnnouncementDate($input['start_at'] ?? null);
$expiresAt = normalizeAnnouncementDate($input['expires_at'] ?? null);
if ($startAt && $expiresAt && strcmp($expiresAt, $startAt) <= 0) errorResponse('Expiry must be after the start date.', 422);
if ($expiresAt && strcmp($expiresAt, announcementUtcNow()) <= 0 && $published) {
    errorResponse('An expired announcement cannot be published.', 422);
}
if ($published && $startAt && strcmp($startAt, announcementUtcNow()) <= 0) {
    $startAt = null;
}
$userId = announcementUserId($user);

try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $values = [
        ':title_en'=>$titleEn, ':title_bn'=>$titleBn ?: null, ':message_en'=>$messageEn,
        ':message_bn'=>$messageBn ?: null, ':image_path'=>$imagePath,
        ':announcement_type'=>$type, ':display_style'=>$style,
        ':button_text_en'=>$buttonTextEn ?: null, ':button_text_bn'=>$buttonTextBn ?: null,
        ':button_url'=>$buttonUrl, ':priority'=>$priority, ':display_order'=>$displayOrder,
        ':is_enabled'=>$enabled ? 1 : 0, ':is_published'=>$published ? 1 : 0,
        ':status'=>$status,
        ':start_at'=>$startAt, ':expires_at'=>$expiresAt,
        ':dismissal_mode'=>$dismissalMode, ':dismissal_duration'=>$duration,
        ':updated_by'=>$userId,
    ];
    if ($id !== false && $id !== null) {
        $old = $db->prepare('SELECT * FROM homepage_announcements WHERE id = :id');
        $old->execute([':id'=>$id]);
        $oldRow = announcementRow($old);
        if (!$oldRow) errorResponse('Announcement not found.', 404);
        $materialFields = [
            'title_en','title_bn','message_en','message_bn','image_path','announcement_type',
            'display_style','button_text_en','button_text_bn','button_url','dismissal_mode','dismissal_duration'
        ];
        $materialChanged = false;
        foreach ($materialFields as $field) {
            if (array_key_exists($field, $oldRow) && (string) ($oldRow[$field] ?? '') !== (string) ($values[':' . $field] ?? '')) {
                $materialChanged = true;
                break;
            }
        }
        $revision = $materialChanged ? ((int) ($oldRow['revision'] ?? 1) + 1) : (int) ($oldRow['revision'] ?? 1);
        $values[':revision'] = $revision;
        $values[':published_at'] = $published
            ? (($oldRow['published_at'] ?? null) ?: ($startAt ?? announcementUtcNow()))
            : null;
        $oldImage = (string) ($oldRow['image_path'] ?? '');
        if ($oldImage !== '' && $oldImage !== $imagePath) {
            $relative = ltrim($oldImage, '/');
            $file = realpath(__DIR__ . '/../../' . $relative);
            $uploadRoot = realpath(__DIR__ . '/../../assets/uploads/announcements');
            if ($file && $uploadRoot && str_starts_with($file, $uploadRoot . DIRECTORY_SEPARATOR)) {
                @unlink($file);
            }
        }
        $values[':id']=$id;
        $stmt = $db->prepare('UPDATE homepage_announcements SET title_en=:title_en,title_bn=:title_bn,message_en=:message_en,message_bn=:message_bn,image_path=:image_path,announcement_type=:announcement_type,display_style=:display_style,button_text_en=:button_text_en,button_text_bn=:button_text_bn,button_url=:button_url,priority=:priority,display_order=:display_order,is_enabled=:is_enabled,is_published=:is_published,status=:status,published_at=:published_at,start_at=:start_at,expires_at=:expires_at,dismissal_mode=:dismissal_mode,dismissal_duration=:dismissal_duration,revision=:revision,updated_by=:updated_by WHERE id=:id');
        $stmt->execute($values);
        logAnnouncementAudit($user, 'update', $id, $oldRow, $values);
    } else {
        $values[':created_by']=$userId;
        $values[':revision'] = 1;
        $values[':published_at'] = $published ? ($startAt ?? announcementUtcNow()) : null;
        $stmt = $db->prepare('INSERT INTO homepage_announcements (title_en,title_bn,message_en,message_bn,image_path,announcement_type,display_style,button_text_en,button_text_bn,button_url,priority,display_order,is_enabled,is_published,status,published_at,start_at,expires_at,dismissal_mode,dismissal_duration,revision,created_by,updated_by) VALUES (:title_en,:title_bn,:message_en,:message_bn,:image_path,:announcement_type,:display_style,:button_text_en,:button_text_bn,:button_url,:priority,:display_order,:is_enabled,:is_published,:status,:published_at,:start_at,:expires_at,:dismissal_mode,:dismissal_duration,:revision,:created_by,:updated_by)');
        $stmt->execute($values);
        $id=(int)$db->lastInsertId();
        logAnnouncementAudit($user, 'create', $id, null, $values);
    }
    $db->commit();
    successResponse(['id'=>$id], 'Announcement saved');
} catch (Throwable $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('Announcement save error: ' . $e->getMessage());
    errorResponse('Could not save announcement.', 500);
}
