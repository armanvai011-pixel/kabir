SELECT
  id,
  name,
  slug,
  account_email,
  user_id,
  status
FROM doctor_profiles
WHERE deleted_at IS NULL
  AND (
    account_email IS NULL
    OR TRIM(account_email)=''
    OR (account_email IS NOT NULL AND account_email NOT IN (
      SELECT LOWER(TRIM(email)) FROM users
      WHERE users.id=doctor_profiles.user_id
        AND users.email_verified_at IS NOT NULL
        AND users.is_active=1
    ))
  )
ORDER BY id;

SELECT
  LOWER(TRIM(account_email)) AS normalized_email,
  COUNT(*) AS profile_count,
  GROUP_CONCAT(id ORDER BY id SEPARATOR ',') AS profile_ids
FROM doctor_profiles
WHERE account_email IS NOT NULL
  AND TRIM(account_email)<>''
  AND deleted_at IS NULL
GROUP BY LOWER(TRIM(account_email))
HAVING COUNT(*)>1;

SELECT
  u.id AS user_id,
  u.email,
  u.role,
  u.is_active,
  u.email_verified_at,
  COUNT(dp.id) AS linked_profile_count,
  GROUP_CONCAT(dp.id ORDER BY dp.id SEPARATOR ',') AS profile_ids
FROM users u
JOIN doctor_profiles dp ON dp.user_id=u.id
WHERE dp.deleted_at IS NULL
GROUP BY u.id,u.email,u.role,u.is_active,u.email_verified_at
HAVING COUNT(dp.id)>1;
