<?php
require_once __DIR__ . '/../../auth/middleware.php';
handleCors();
requireMethod('POST');
$admin=requireAdmin();
$ifSuperAdmin = ($admin['session_type'] ?? '') === 'admin_content' && ($admin['role'] ?? '') === 'super_admin';
if (!$ifSuperAdmin) errorResponse('Only the Super Admin can change administrator account status.',403);
requireCsrfToken();
$input=getJsonInput();$id=(int)($input['id']??0);$action=trim((string)($input['action']??''));
if($id<1||!in_array($action,['activate','suspend','deactivate','restore'],true))errorResponse('Invalid administrator status action.',422);
try{$db=Database::getInstance();$db->beginTransaction();
$find=$db->prepare('SELECT * FROM admin_accounts WHERE id=:id FOR UPDATE');$find->execute([':id'=>$id]);$old=$find->fetch(PDO::FETCH_ASSOC);if(!$old)errorResponse('Administrator not found.',404);
$roleCheck=$db->prepare('SELECT COUNT(*) FROM admin_account_roles ar JOIN admin_roles r ON r.id=ar.role_id WHERE ar.account_type=\'admin_account\' AND ar.account_id=:id AND r.slug=\'super_admin\'');
$roleCheck->execute([':id'=>$id]);
if((int)$roleCheck->fetchColumn()>0)errorResponse('The bootstrap Super Admin account cannot be suspended or deactivated.',403);
$isActive=in_array($action,['activate','restore'],true)?1:0;
$update=$db->prepare('UPDATE admin_accounts SET is_active=:is_active WHERE id=:id');$update->execute([':is_active'=>$isActive,':id'=>$id]);
if(!$isActive){
  $db->prepare('DELETE FROM admin_sessions WHERE admin_id=:id')->execute([':id'=>$id]);
  $db->prepare("UPDATE auth_sessions SET revoked_at=NOW() WHERE account_type='admin_content' AND account_id=:id AND revoked_at IS NULL")->execute([':id'=>$id]);
}
logAudit((int)$admin['id'],null,'admin_status_'.$action,'admin',$id,$old,['is_active'=>(bool)$isActive,'reason'=>(string)($input['reason']??'')]);$db->commit();
successResponse(['id'=>$id,'is_active'=>(bool)$isActive],'Administrator status updated');
}catch(Throwable$e){if(isset($db)&&$db->inTransaction())$db->rollBack();error_log('Admin status update failed: '.$e->getMessage());errorResponse('Could not update administrator status.',500);}
