<?php
function checkDoctorLinkInvariant(bool $condition, string $message): void
{
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

$apiRoot = dirname(__DIR__);
$request = file_get_contents($apiRoot . '/doctor-profiles/link-request.php');
$action = file_get_contents($apiRoot . '/doctor-profiles/link-action.php');
$common = file_get_contents($apiRoot . '/doctor-profiles/link-common.php');
$adminList = file_get_contents($apiRoot . '/doctor-profiles/admin-list.php');
$publicList = file_get_contents($apiRoot . '/doctor-profiles/public-list.php');
$publicDetail = file_get_contents($apiRoot . '/doctor-profiles/public-detail.php');
$appointmentList = file_get_contents($apiRoot . '/appointments/list.php');
$save = file_get_contents($apiRoot . '/doctor-profiles/save.php');

checkDoctorLinkInvariant(str_contains($request, 'email_verified_at'), 'A link request requires verified email ownership.');
checkDoctorLinkInvariant(!str_contains($request, "@gmail.com"), 'A link request does not restrict email to Gmail.');
checkDoctorLinkInvariant(str_contains($request, 'account_email'), 'A link request compares the private profile account email.');
checkDoctorLinkInvariant(!str_contains($request, "\$input['gmail']"), 'A browser-supplied Gmail value is not used for identity.');
checkDoctorLinkInvariant(str_contains($common, "['admin', 'super_admin']"), 'Only Administrator and Super Admin can manage links.');
checkDoctorLinkInvariant(str_contains($action, "doctor_profile_link_unlinked"), 'Unlink actions are audited.');
checkDoctorLinkInvariant(str_contains($common, 'decided_by_account_type'), 'Link history preserves admin-account attribution.');
checkDoctorLinkInvariant(str_contains($adminList, 'doctorProfileLinkHistory'), 'Administrator list includes link history.');
checkDoctorLinkInvariant(!str_contains($publicList, 'user_id'), 'Public profile list does not expose user IDs.');
checkDoctorLinkInvariant(str_contains($publicDetail, "'user_id','account_email'"), 'Public profile detail removes private account fields.');
checkDoctorLinkInvariant(!str_contains($save, "'user_id'=>"), 'Profile editing cannot directly assign an internal account.');
checkDoctorLinkInvariant(str_contains($appointmentList, 'a.doctor_profile_id=:own_profile_id'), 'Doctor appointments are scoped to the approved canonical profile.');
checkDoctorLinkInvariant(!str_contains($appointmentList, 'OR a.doctor_id=:own_doctor_id'), 'Doctor appointment scope does not fall back to legacy user IDs.');

echo "Doctor profile linking source checks passed.\n";
