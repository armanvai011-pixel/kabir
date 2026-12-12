<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/middleware.php';

handleCors();
requireMethod('POST');
$admin = requirePermission('manage_users');
requireCsrfToken();
$input = getJsonInput();
$missing = validateRequired($input,['user_id']);
if ($missing) errorResponse('Missing required fields',400,['missing_fields'=>$missing]);
$targetUserId=(int)$input['user_id'];
$reason=trim((string)($input['reason']??''));

try{
$db=Database::getInstance();ensureUsersSchema($db);$db->beginTransaction();
$find=$db->prepare('SELECT id,email,full_name,role,registration_status FROM users WHERE id=:id FOR UPDATE');
$find->execute([':id'=>$targetUserId]);$target=$find->fetch();
if(!$target)errorResponse('User not found',404);
if($target['registration_status']!== 'pending')errorResponse('User is not pending approval. Current status: '.$target['registration_status'],409);
$update=$db->prepare("UPDATE users SET registration_status='rejected',approval_status='rejected',is_active=0,approved_by=:admin_id,approved_at=NOW(),rejection_reason=:reason,actual_role=NULL,updated_at=NOW() WHERE id=:id");
$update->execute([':admin_id'=>(int)$admin['id'],':reason'=>$reason!==''?$reason:null,':id'=>$targetUserId]);
if($update->rowCount()<1)errorResponse('Rejection did not persist.',500);
$db->prepare('DELETE FROM user_sessions WHERE user_id=:id')->execute([':id'=>$targetUserId]);
logAudit((int)$admin['id'],null,'reject','user',$targetUserId,['registration_status'=>$target['registration_status']],['registration_status'=>'rejected','reason'=>$reason]);
$db->commit();
successResponse(['user_id'=>$targetUserId,'status'=>'rejected'],'Account rejected');
}catch(Throwable$e){if(isset($db)&&$db->inTransaction())$db->rollBack();error_log('Rejection error: '.$e->getMessage());errorResponse('Failed to reject account',500);}
