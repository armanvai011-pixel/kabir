<?php
require_once __DIR__ . '/../../auth/middleware.php';
handleCors();
requireMethod('GET');
$admin=requireAdmin();
$ifSuperAdmin = ($admin['session_type'] ?? '') === 'admin_content' && ($admin['role'] ?? '') === 'super_admin';
if (!$ifSuperAdmin) errorResponse('Only the Super Admin can list administrator accounts.',403);
$db=Database::getInstance();

$page=max(1,(int)getParam('page',1));
$limit=min(100,max(1,(int)getParam('limit',24)));
$offset=($page-1)*$limit;
$search=trim((string)getParam('search',''));
$params=[];$where=[];
if($search!==''){$where[]='(a.username LIKE :search OR a.display_name LIKE :search)';$params[':search']='%'.$search.'%';}
$whereSql=$where?implode(' AND ',$where):'1=1';
$count=$db->prepare("SELECT COUNT(*) FROM admin_accounts a WHERE $whereSql");
$count->execute($params);$total=(int)$count->fetchColumn();
$sql="SELECT id,username,display_name,is_active,last_login_at,created_at FROM admin_accounts a WHERE $whereSql ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
$stmt=$db->prepare($sql);foreach($params as$key=>$value)$stmt->bindValue($key,$value);$stmt->bindValue(':limit',$limit,PDO::PARAM_INT);$stmt->bindValue(':offset',$offset,PDO::PARAM_INT);$stmt->execute();
$admins=$stmt->fetchAll(PDO::FETCH_ASSOC);
foreach($admins as&$row){$row['id']=(int)$row['id'];$row['is_active']=(bool)$row['is_active'];}
unset($row);
paginatedResponse($admins,$total,$page,$limit);
