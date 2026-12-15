<?php
require_once __DIR__ . '/common.php';
handleCors();
requireMethod('POST');
$admin = doctorProfileAdmin();
requireCsrfToken();
$input = getJsonInput();
$id = (int) ($input['id'] ?? 0);
$permission = $id > 0 ? 'edit_doctor_profiles' : 'create_doctor_profiles';
doctorProfileRequire($admin, $permission);
$name = trim((string) ($input['name'] ?? ''));
if ($name === '') errorResponse('Doctor name is required.', 422);
if (mb_strlen($name) > 255) errorResponse('Doctor name is too long.', 422);
$slug = doctorProfileSlug((string) ($input['slug'] ?? $name));
if ($slug === '') errorResponse('A valid doctor URL slug is required.', 422);
$level = (string) ($input['presentation_level'] ?? 'basic');
if (!in_array($level, ['basic','complete','featured'], true)) errorResponse('Invalid presentation level.', 422);
try {
    $db = Database::getInstance();
    $db->beginTransaction();
    $fields = [
        'name'=>(string)$name,
        'name_bn'=>(string)($input['name_bn'] ?? ''),
        'designation'=>(string)($input['designation'] ?? ''),
        'designation_bn'=>(string)($input['designation_bn'] ?? ''),
        'specialty'=>(string)($input['specialty'] ?? ''),
        'specialty_bn'=>(string)($input['specialty_bn'] ?? ''),
        'short_qualifications'=>(string)($input['short_qualifications'] ?? ''),
        'short_qualifications_bn'=>(string)($input['short_qualifications_bn'] ?? ''),
        'short_bio'=>(string)($input['short_bio'] ?? ''),
        'short_bio_bn'=>(string)($input['short_bio_bn'] ?? ''),
        'full_bio'=>(string)($input['full_bio'] ?? ''),
        'full_bio_bn'=>(string)($input['full_bio_bn'] ?? ''),
        'photograph_url'=>(string)($input['photograph_url'] ?? ''),
        'years_experience'=>(int)($input['years_experience'] ?? 0),
        'workplace'=>(string)($input['workplace'] ?? ''),
        'workplace_bn'=>(string)($input['workplace_bn'] ?? ''),
        'chamber_name'=>(string)($input['chamber_name'] ?? ''),
        'chamber_address'=>(string)($input['chamber_address'] ?? ''),
        'chamber_address_bn'=>(string)($input['chamber_address_bn'] ?? ''),
        'appointment_instructions'=>(string)($input['appointment_instructions'] ?? ''),
        'appointment_instructions_bn'=>(string)($input['appointment_instructions_bn'] ?? ''),
        'public_contact'=>(string)($input['public_contact'] ?? ''),
        'presentation_level'=>$level,
        'homepage_visible'=>(int) filter_var($input['homepage_visible'] ?? false, FILTER_VALIDATE_BOOLEAN),
        'is_featured'=>(int) filter_var($input['is_featured'] ?? false, FILTER_VALIDATE_BOOLEAN),
        'display_order'=>(int)($input['display_order'] ?? 0),
    ];
    if ($id > 0) {
        $find = $db->prepare('SELECT * FROM doctor_profiles WHERE id=:id FOR UPDATE');
        $find->execute([':id'=>$id]);
        $old = $find->fetch(PDO::FETCH_ASSOC);
        if (!$old) errorResponse('Doctor profile not found.',404);
        $set=[];$params=[':id'=>$id];
        foreach ($fields as $key=>$value) { $set[]=$key.'=:'.$key; $params[':'.$key]=$value ?: null; }
        $set[]='slug=:slug';$params[':slug']=$slug;
        $set[]='updated_by=:user_id';$params[':user_id']=(int)$admin['id'];
        $db->prepare('UPDATE doctor_profiles SET '.implode(',',$set).' WHERE id=:id')->execute($params);
        logAudit((int)$admin['id'],null,'edit','doctor_profile',$id,$old,$fields);
        $savedId=$id;
    } else {
        $stmt=$db->prepare(
            'INSERT INTO doctor_profiles (
                slug,doctor_key,name,name_bn,designation,designation_bn,specialty,specialty_bn,
                short_qualifications,short_qualifications_bn,short_bio,short_bio_bn,full_bio,full_bio_bn,
                photograph_url,years_experience,workplace,workplace_bn,chamber_name,chamber_address,chamber_address_bn,
                appointment_instructions,appointment_instructions_bn,public_contact,presentation_level,
                status,homepage_visible,is_featured,display_order,created_by,updated_by
             ) VALUES (
                :slug,NULL,:name,:name_bn,:designation,:designation_bn,:specialty,:specialty_bn,
                :short_qualifications,:short_qualifications_bn,:short_bio,:short_bio_bn,:full_bio,:full_bio_bn,
                :photograph_url,:years_experience,:workplace,:workplace_bn,:chamber_name,:chamber_address,:chamber_address_bn,
                :appointment_instructions,:appointment_instructions_bn,:public_contact,:presentation_level,
                \'draft\',:homepage_visible,:is_featured,:display_order,:user_id,:user_id
             )'
        );
        $params=[':slug'=>$slug]; foreach($fields as $key=>$value)$params[':'.$key]=$value ?: null;
        $params[':user_id']=(int)$admin['id'];
        $stmt->execute($params);
        $savedId=(int)$db->lastInsertId();
        logAudit((int)$admin['id'],null,'create','doctor_profile',$savedId,null,$fields);
    }
    $db->commit();
    successResponse(['id'=>$savedId,'slug'=>$slug], 'Doctor profile saved');
} catch (PDOException $e) {
    if (isset($db)&&$db->inTransaction())$db->rollBack();
    if ((int)$e->getCode()===23000) errorResponse('A doctor profile with this slug already exists.',409);
    error_log('Doctor profile save failed: '.$e->getMessage());
    errorResponse('Could not save doctor profile.',500);
} catch (Throwable $e) {
    if (isset($db)&&$db->inTransaction())$db->rollBack();
    error_log('Doctor profile save failed: '.$e->getMessage());
    errorResponse('Could not save doctor profile.',500);
}
