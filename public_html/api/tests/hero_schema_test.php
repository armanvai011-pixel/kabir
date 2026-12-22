<?php

require_once dirname(__DIR__) . '/frontpage/storage.php';
require_once dirname(__DIR__) . '/frontpage/hero_schema.php';

function checkHero(bool $condition, string $message): void
{
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

$legacy = heroConfigForClient([
    'taglineEn' => 'Legacy heading',
    'backgroundType' => 'image',
    'primaryColor' => '#ff0000',
    'revision' => 3,
]);
checkHero($legacy['taglineEn'] === 'Legacy heading', 'Legacy Hero text is retained.');
checkHero($legacy['revision'] === 3, 'Legacy revision metadata is normalized.');
checkHero(!array_key_exists('backgroundType', $legacy), 'Unsupported visual fields are excluded.');
checkHero(isValidHeroDestination('#appointments'), 'Anchor destinations are valid.');
checkHero(isValidHeroDestination('https://example.com/appointments'), 'HTTPS destinations are valid.');
checkHero(!isValidHeroDestination('javascript:alert(1)'), 'JavaScript destinations are rejected.');
checkHero(!isValidHeroDestination('vbscript:msgbox(1)'), 'VBScript destinations are rejected.');
checkHero(!isValidHeroDestination('data:text/html,test'), 'Data destinations are rejected.');
checkHero(isValidHeroDestination(''), 'Blank destinations use a safe fallback.');

$userActor = heroActorFromUser([
    'session_type' => 'user',
    'id' => 42,
    'role' => 'admin',
]);
checkHero($userActor['actor_type'] === 'user', 'User actors retain the user account type.');
checkHero(heroUserIdForLegacyFk([
    'session_type' => 'user',
    'id' => 42,
]) === 42, 'User actors can populate the legacy users foreign key.');

$adminActor = heroActorFromUser([
    'session_type' => 'admin_content',
    'id' => 77,
    'role' => 'system_admin',
]);
checkHero($adminActor['actor_type'] === 'admin_content', 'Admin actors retain their account type.');
checkHero(heroUserIdForLegacyFk([
    'session_type' => 'admin_content',
    'id' => 77,
]) === null, 'Admin actors cannot populate the users foreign key.');

fwrite(STDOUT, "Hero schema checks passed.\n");
