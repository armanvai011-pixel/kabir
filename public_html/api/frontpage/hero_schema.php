<?php

const HERO_SCHEMA_VERSION = 1;

function heroConfigFields(): array
{
    return [
        'language' => ['type' => 'enum', 'values' => ['en', 'bn']],
        'introBadgeEn' => ['type' => 'text', 'max' => 160],
        'introBadgeBn' => ['type' => 'text', 'max' => 160],
        'taglineEn' => ['type' => 'text', 'max' => 160],
        'taglineBn' => ['type' => 'text', 'max' => 160],
        'subheadingEn' => ['type' => 'text', 'max' => 180],
        'subheadingBn' => ['type' => 'text', 'max' => 180],
        'heroTaglineEn' => ['type' => 'text', 'max' => 220],
        'heroTaglineBn' => ['type' => 'text', 'max' => 220],
        'heroDescriptionEn' => ['type' => 'text', 'max' => 600],
        'heroDescriptionBn' => ['type' => 'text', 'max' => 600],
        'patientCareTextEn' => ['type' => 'text', 'max' => 220],
        'patientCareTextBn' => ['type' => 'text', 'max' => 220],
        'service1LabelEn' => ['type' => 'text', 'max' => 160],
        'service1LabelBn' => ['type' => 'text', 'max' => 160],
        'service2LabelEn' => ['type' => 'text', 'max' => 160],
        'service2LabelBn' => ['type' => 'text', 'max' => 160],
        'service3LabelEn' => ['type' => 'text', 'max' => 160],
        'service3LabelBn' => ['type' => 'text', 'max' => 160],
        'cta1Label' => ['type' => 'text', 'max' => 80],
        'cta1LabelBn' => ['type' => 'text', 'max' => 80],
        'cta2Label' => ['type' => 'text', 'max' => 80],
        'cta2LabelBn' => ['type' => 'text', 'max' => 80],
        'cta1Destination' => ['type' => 'url', 'max' => 2048],
        'cta2Destination' => ['type' => 'url', 'max' => 2048],
        'published' => ['type' => 'boolean'],
    ];
}

function heroConfigForStorage(array $config): array
{
    $defaults = defaultFrontPageConfig()['heroSection'];
    $normalized = mergeFrontPageContent($defaults, $config);
    $normalized['schema_version'] = HERO_SCHEMA_VERSION;
    $normalized['revision'] = max(0, (int) ($config['revision'] ?? 0));
    return $normalized;
}

function heroConfigForClient(array $config): array
{
    $result = [];
    foreach (array_keys(heroConfigFields()) as $field) {
        if (array_key_exists($field, $config)) {
            $result[$field] = $config[$field];
        }
    }
    $result['schema_version'] = HERO_SCHEMA_VERSION;
    $result['revision'] = max(0, (int) ($config['revision'] ?? 0));
    $result['updated_at'] = is_string($config['updated_at'] ?? null)
        ? $config['updated_at']
        : null;
    return $result;
}

function validateHeroConfig(array $config): array
{
    foreach (heroConfigFields() as $field => $rule) {
        if (!array_key_exists($field, $config)) {
            continue;
        }
        $value = $config[$field];
        if ($rule['type'] === 'enum') {
            if (!is_string($value) || !in_array($value, $rule['values'], true)) {
                errorResponse('Invalid value for ' . $field . '.', 422);
            }
            continue;
        }
        if ($rule['type'] === 'boolean') {
            if (!is_bool($value)) {
                errorResponse($field . ' must be a boolean.', 422);
            }
            continue;
        }
        if (!is_string($value)) {
            errorResponse($field . ' must be text.', 422);
        }
        if (mb_strlen($value) > $rule['max']) {
            errorResponse($field . ' exceeds the maximum length.', 422);
        }
        if (preg_match('/<\/?[a-z][^>]*>/i', $value)
            || preg_match('/(?:javascript|vbscript|data)\s*:/i', $value)) {
            errorResponse($field . ' contains prohibited content.', 422);
        }
        if ($rule['type'] === 'url' && !isValidHeroDestination($value)) {
            errorResponse($field . ' must be a safe HTTP(S), relative, or anchor URL.', 422);
        }
    }
    return heroConfigForStorage($config);
}

function isValidHeroDestination(string $destination): bool
{
    $destination = trim($destination);
    if ($destination === '') {
        return true;
    }
    if (preg_match('/^(?:#|\/|\.\/|\?)/', $destination)) {
        return !preg_match('/[\x00-\x1F\x7F]/', $destination);
    }
    if (!filter_var($destination, FILTER_VALIDATE_URL)) {
        return false;
    }
    $scheme = strtolower((string) parse_url($destination, PHP_URL_SCHEME));
    return in_array($scheme, ['http', 'https'], true);
}

function heroActorFromUser(array $user): array
{
    $sessionType = (string) ($user['session_type'] ?? '');
    $actorId = (int) ($user['id'] ?? 0);
    if (!in_array($sessionType, ['user', 'admin_content'], true) || $actorId < 1) {
        errorResponse('The authenticated account cannot be attributed safely.', 403);
    }
    return [
        'actor_type' => $sessionType,
        'actor_id' => $actorId,
        'actor_role' => (string) ($user['role'] ?? ''),
    ];
}

function heroUserIdForLegacyFk(array $user): ?int
{
    return ($user['session_type'] ?? '') === 'user'
        ? (int) ($user['id'] ?? 0)
        : null;
}

