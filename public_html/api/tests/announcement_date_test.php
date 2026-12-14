<?php
require_once __DIR__ . '/../announcements/common.php';

function assertDateValue(bool $condition, string $label): void {
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$label}\n");
        exit(1);
    }
}

$utc = normalizeAnnouncementDate('2026-12-14T12:30');
assertDateValue($utc === '2026-12-14 06:30:00', 'Asia/Dhaka datetime converts to UTC');

$back = formatAnnouncementDateForDhaka('2026-12-14 06:30:00');
assertDateValue($back === '2026-12-14 12:30:00', 'UTC datetime converts to Asia/Dhaka');

$base = [
    'status' => 'published',
    'is_enabled' => 1,
    'is_published' => 1,
    'start_at' => '2026-12-14 06:30:00',
    'expires_at' => '2026-12-14 07:30:00',
];
assertDateValue(effectiveAnnouncementStatus($base, '2026-12-14 06:29:59') === 'scheduled', 'Scheduled before start');
assertDateValue(effectiveAnnouncementStatus($base, '2026-12-14 06:30:00') === 'published', 'Published at exact start');
assertDateValue(effectiveAnnouncementStatus($base, '2026-12-14 07:30:00') === 'expired', 'Expired at exact expiry');
$disabled = $base;
$disabled['is_enabled'] = 0;
assertDateValue(effectiveAnnouncementStatus($disabled, '2026-12-14 06:30:00') === 'disabled', 'Disabled overrides publication');

echo "Announcement date and effective-status checks passed.\n";
