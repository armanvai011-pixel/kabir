<?php
require_once __DIR__ . '/common.php';

function doctorProfileLinkAdmin(): array
{
    $admin = requireAuth();
    if (!in_array((string) ($admin['role'] ?? ''), ['admin', 'super_admin'], true)) {
        errorResponse('Only Administrator and Super Admin can manage doctor profile links.', 403);
    }
    return $admin;
}

function doctorProfileLinkRequestForUser(PDO $db, int $userId): ?array
{
    $stmt = $db->prepare(
        'SELECT l.*, p.name AS profile_name, p.slug AS profile_slug
         FROM doctor_profile_link_requests l
         JOIN doctor_profiles p ON p.id = l.doctor_profile_id
         WHERE l.requested_by_user_id = :user_id
         ORDER BY l.requested_at DESC, l.id DESC
         LIMIT 1'
    );
    $stmt->execute([':user_id' => $userId]);
    return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
}

function doctorProfileLinkNameMatches(array $profile, array $user): bool
{
    $normalize = static function (string $value): string {
        $value = mb_strtolower(trim($value), 'UTF-8');
        $value = preg_replace('/^(?:dr\.?|prof(?:essor)?\.?)\s+/iu', '', $value) ?? $value;
        $value = preg_replace('/[^\p{L}\p{N}]+/u', '', $value) ?? $value;
        return $value;
    };
    $accountName = $normalize((string) ($user['full_name'] ?? ''));
    if ($accountName === '') return false;
    foreach ([$profile['name'] ?? '', $profile['name_bn'] ?? ''] as $profileName) {
        $normalizedProfileName = $normalize((string) $profileName);
        if ($normalizedProfileName !== '' && $normalizedProfileName === $accountName) {
            return true;
        }
    }
    return false;
}

function doctorProfileLinkHistory(PDO $db): array
{
    $stmt = $db->query(
        "SELECT l.id, l.doctor_profile_id, l.requested_by_user_id,
                l.requested_email, l.status, l.requested_at,
                l.decided_by_user_id, l.decided_by_account_type,
                l.decided_by_account_id, l.decided_at, l.decision_note,
                requester.full_name AS requester_name,
                COALESCE(decider.full_name, admin_decider.display_name) AS decider_name,
                p.name AS profile_name, p.slug AS profile_slug
         FROM doctor_profile_link_requests l
         JOIN doctor_profiles p ON p.id = l.doctor_profile_id
         JOIN users requester ON requester.id = l.requested_by_user_id
         LEFT JOIN users decider ON decider.id = l.decided_by_user_id
         LEFT JOIN admin_accounts admin_decider
           ON l.decided_by_account_type = 'admin_account'
          AND admin_decider.id = l.decided_by_account_id
         ORDER BY l.requested_at DESC, l.id DESC"
    );
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}
