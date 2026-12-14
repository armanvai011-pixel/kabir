<?php
require_once __DIR__ . '/common.php';

handleCors();
requireMethod('POST');
$user = announcementAdmin();
requireCsrfToken();
if (!isset($_FILES['image'])) errorResponse('No image uploaded.', 400);
$file = $_FILES['image'];
if (!isset($file['tmp_name'], $file['error'], $file['size']) || $file['error'] !== UPLOAD_ERR_OK) errorResponse('Image upload failed.', 400);
if ($file['size'] < 1 || $file['size'] > 2 * 1024 * 1024) errorResponse('Image must be between 1 byte and 2 MB.', 422);
$allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
if (!isset($allowed[$mime])) errorResponse('Only JPG, PNG, and WEBP images are allowed.', 422);
$dimension = @getimagesize($file['tmp_name']);
if ($dimension === false || $dimension[0] > 6000 || $dimension[1] > 6000) errorResponse('Invalid or oversized image dimensions.', 422);

$directory = __DIR__ . '/../../assets/uploads/announcements';
if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) errorResponse('Could not create upload directory.', 500);
$filename = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
$destination = $directory . '/' . $filename;
if (!move_uploaded_file($file['tmp_name'], $destination)) errorResponse('Could not store the uploaded image.', 500);
$path = '/assets/uploads/announcements/' . $filename;
logAnnouncementAudit($user, 'upload', null, null, ['path' => $path]);
successResponse(['path' => $path, 'url' => $path], 'Image uploaded');
