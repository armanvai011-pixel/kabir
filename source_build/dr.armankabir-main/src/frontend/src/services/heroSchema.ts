import type { HeroSection } from "./landing";

export const HERO_SCHEMA_VERSION = 1;

export const HERO_TEXT_LIMITS = {
	introBadgeEn: 160,
	introBadgeBn: 160,
	taglineEn: 160,
	taglineBn: 160,
	subheadingEn: 180,
	subheadingBn: 180,
	heroTaglineEn: 220,
	heroTaglineBn: 220,
	heroDescriptionEn: 600,
	heroDescriptionBn: 600,
	patientCareTextEn: 220,
	patientCareTextBn: 220,
	service1LabelEn: 160,
	service1LabelBn: 160,
	service2LabelEn: 160,
	service2LabelBn: 160,
	service3LabelEn: 160,
	service3LabelBn: 160,
	cta1Label: 80,
	cta1LabelBn: 80,
	cta2Label: 80,
	cta2LabelBn: 80,
	cta1Destination: 2048,
	cta2Destination: 2048,
} as const;

export type HeroTextField = keyof typeof HERO_TEXT_LIMITS;

const HERO_FIELDS = [
	"language",
	...Object.keys(HERO_TEXT_LIMITS),
	"published",
] as const;

export function normalizeHeroSection(value: unknown): HeroSection {
	const source =
		value && typeof value === "object" && !Array.isArray(value)
			? (value as Record<string, unknown>)
			: {};
	const result: Record<string, unknown> = {};
	for (const field of HERO_FIELDS) {
		if (field in source) result[field] = source[field];
	}
	return {
		language: source.language === "bn" ? "bn" : "en",
		introBadgeEn:
			typeof source.introBadgeEn === "string" ? source.introBadgeEn : "",
		introBadgeBn:
			typeof source.introBadgeBn === "string" ? source.introBadgeBn : "",
		taglineEn: typeof source.taglineEn === "string" ? source.taglineEn : "",
		taglineBn: typeof source.taglineBn === "string" ? source.taglineBn : "",
		subheadingEn:
			typeof source.subheadingEn === "string" ? source.subheadingEn : "",
		subheadingBn:
			typeof source.subheadingBn === "string" ? source.subheadingBn : "",
		heroTaglineEn:
			typeof source.heroTaglineEn === "string" ? source.heroTaglineEn : "",
		heroTaglineBn:
			typeof source.heroTaglineBn === "string" ? source.heroTaglineBn : "",
		heroDescriptionEn:
			typeof source.heroDescriptionEn === "string"
				? source.heroDescriptionEn
				: "",
		heroDescriptionBn:
			typeof source.heroDescriptionBn === "string"
				? source.heroDescriptionBn
				: "",
		patientCareTextEn:
			typeof source.patientCareTextEn === "string"
				? source.patientCareTextEn
				: "",
		patientCareTextBn:
			typeof source.patientCareTextBn === "string"
				? source.patientCareTextBn
				: "",
		service1LabelEn:
			typeof source.service1LabelEn === "string" ? source.service1LabelEn : "",
		service1LabelBn:
			typeof source.service1LabelBn === "string" ? source.service1LabelBn : "",
		service2LabelEn:
			typeof source.service2LabelEn === "string" ? source.service2LabelEn : "",
		service2LabelBn:
			typeof source.service2LabelBn === "string" ? source.service2LabelBn : "",
		service3LabelEn:
			typeof source.service3LabelEn === "string" ? source.service3LabelEn : "",
		service3LabelBn:
			typeof source.service3LabelBn === "string" ? source.service3LabelBn : "",
		cta1Label: typeof source.cta1Label === "string" ? source.cta1Label : "",
		cta1LabelBn:
			typeof source.cta1LabelBn === "string" ? source.cta1LabelBn : "",
		cta2Label: typeof source.cta2Label === "string" ? source.cta2Label : "",
		cta2LabelBn:
			typeof source.cta2LabelBn === "string" ? source.cta2LabelBn : "",
		cta1Destination:
			typeof source.cta1Destination === "string"
				? source.cta1Destination
				: "#appointments",
		cta2Destination:
			typeof source.cta2Destination === "string"
				? source.cta2Destination
				: "#emergency",
		published: source.published !== false,
		schema_version: HERO_SCHEMA_VERSION,
		revision: Number.isInteger(source.revision)
			? Math.max(0, source.revision as number)
			: 0,
		updated_at:
			typeof source.updated_at === "string" ? source.updated_at : undefined,
	};
}

export function validateHeroSection(hero: HeroSection): string | null {
	if (hero.language !== "en" && hero.language !== "bn")
		return "Choose a supported Hero language.";
	for (const [field, limit] of Object.entries(HERO_TEXT_LIMITS) as [
		HeroTextField,
		number,
	][]) {
		const value = hero[field] ?? "";
		if (value.length > limit) return `${field} exceeds ${limit} characters.`;
		if (
			/<\/?[a-z][^>]*>/i.test(value) ||
			/(?:javascript|vbscript|data)\s*:/i.test(value)
		) {
			return `${field} contains prohibited content.`;
		}
	}
	for (const field of ["cta1Destination", "cta2Destination"] as const) {
		if (!isSafeHeroDestination(hero[field] ?? "")) {
			return `${field} must be a safe HTTP(S), relative, or anchor URL.`;
		}
	}
	return null;
}

export function isSafeHeroDestination(destination: string): boolean {
	const value = destination.trim();
	if (!value) return true;
	if (/^(?:#|\/|\.\/|\?)/.test(value)) {
		return !Array.from(value).some((character) => {
			const code = character.charCodeAt(0);
			return code <= 31 || code === 127;
		});
	}
	try {
		const url = new URL(value);
		return url.protocol === "http:" || url.protocol === "https:";
	} catch {
		return false;
	}
}
