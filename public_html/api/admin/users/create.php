<?php
require_once __DIR__ . '/../../auth/middleware.php';
handleCors();
requireMethod('POST');
$admin=requireAdmin();
if (($admin['session_type'] ?? '') !== 'admin_content'
    || ($admin['role'] ?? '') !== 'super_admin'
    || !hasPermission($admin, 'create_admin')) {
    errorResponse('Only the Super Admin can create administrator accounts.',403);
}
requireCsrfToken();
$input=getJsonInput();
$username=trim((string)($input['username']??''));
$displayName=trim((string)($input['display_name']??$input['username']??''));
$password=(string)($input['password']??'');
if(!preg_match('/^[a-zA-Z0-9._-]{3,100}$/',$username))errorResponse('Use 3-100 letters, numbers, dots, underscores or hyphen for username.',422);
$passwordError=validatePasswordStrength($password);
if($passwordError)errorResponse($passwordError,422);
try{
$db=Database::getInstance();
$find=$db->prepare('SELECT id FROM admin_accounts WHERE username=:username LIMIT 1');$find->execute([':username'=>$username]);if($find->fetch())errorResponse('An administrator with this username already exists.',409);
$db->beginTransaction();
$insert=$db->prepare("INSERT INTO admin_accounts (username,password_hash,display_name,is_active,created_by) VALUES (:username,:password_hash,:display_name,1,:created_by)");
$insert->execute([':username'=>$username,':password_hash'=>password_hash($password,PASSWORD_DEFAULT),':display_name'=>$displayName,':created_by'=>(int)$admin['id']]);
$id=(int)$db->lastInsertId();
$roleSlug=trim((string)($input['role_slug']??''));
if($roleSlug!==''&&$roleSlug==='super_admin')errorResponse('Super Admin role must be assigned through a separate privileged bootstrap process.',403);
if($roleSlug!==''&&in_array($roleSlug,['system_admin','content_admin','appointment_admin','finance_admin','medical_education_admin'],true)){
$role=$db->prepare('SELECT id FROM admin_roles WHERE slug=:slug');$role->execute([':slug'=>$roleSlug]);$roleId=(int)$role->fetchColumn();
if($roleId)$db->prepare('INSERT IGNORE INTO admin_account_roles(account_type,account_id,role_id,created_by) VALUES(\'admin_account\',:account_id,:role_id,:created_by)')
->execute([':account_id'=>$id,':role_id'=>$roleId,':created_by'=>(int)$admin['id']]);
}
logAudit((int)$admin['id'],null,'create','admin',$id,null,['username'=>$username,'display_name'=>$displayName,'role'=>$roleSlug]);
$db->commit();
successResponse(['id'=>$id,'username'=>$username], 'Administrator created');
}catch(Throwable$e){if(isset($db)&&$db->inTransaction())$db->rollBack();error_log('Admin user create failed: '.$e->getMessage());errorResponse('Could not create administrator.',500);}
