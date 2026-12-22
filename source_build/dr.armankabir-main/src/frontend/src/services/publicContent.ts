import { get, post } from "@/lib/apiClient";
import type { ClinicGalleryImage } from "@/services/clinicGallery";

export interface PublicContentDocument<T> {
	id: number;
	content_key: string;
	status: "draft" | "published";
	revision: number;
	content: T;
	updated_at: string;
	published_at: string | null;
}

export interface PublicContentVersion<T> {
	id: number;
	version_number: number;
	content: T;
	published_by: number | null;
	published_at: string;
}

export interface AboutContent {
	visible: boolean;
	clinicNameEn: string;
	clinicNameBn: string;
	descriptionEn: string;
	descriptionBn: string;
	yearsExperience: number;
	patientCount: string;
	doctorCount: number;
	specialties: string[];
	specialtiesBn: string[];
	affiliations: string[];
	affiliationsBn: string[];
	homepageGalleryVisible?: boolean;
	homepageGalleryImageIds?: number[];
}

export interface ClinicPageSection {
	type:
		| "introduction"
		| "story"
		| "mission_vision_values"
		| "services"
		| "facilities"
		| "patient_care"
		| "expectations"
		| "team"
		| "location_contact";
	visible: boolean;
	headingEn: string;
	headingBn: string;
	descriptionEn: string;
	descriptionBn: string;
	galleryImageIds: number[];
	items: Array<{
		id?: string;
		headingEn: string;
		headingBn: string;
		descriptionEn: string;
		descriptionBn: string;
	}>;
}

export interface ClinicPageContent {
	visible: boolean;
	pageTitleEn: string;
	pageTitleBn: string;
	introEn: string;
	introBn: string;
	homepageVisible?: boolean;
	homepageHeadingEn?: string;
	homepageHeadingBn?: string;
	homepageDescriptionEn?: string;
	homepageDescriptionBn?: string;
	homepageSectionTypes?: ClinicPageSection["type"][];
	homepageGalleryImageIds?: number[];
	sections: ClinicPageSection[];
}

export const EMPTY_ABOUT_CONTENT: AboutContent = {
	visible: false,
	clinicNameEn: "",
	clinicNameBn: "",
	descriptionEn: "",
	descriptionBn: "",
	yearsExperience: 0,
	patientCount: "",
	doctorCount: 0,
	specialties: [],
	specialtiesBn: [],
	affiliations: [],
	affiliationsBn: [],
	homepageGalleryVisible: false,
	homepageGalleryImageIds: [],
};

export function normalizeAboutContent(value: unknown): AboutContent {
	const source =
		value && typeof value === "object" && !Array.isArray(value)
			? (value as Partial<AboutContent>)
			: {};
	const text = (field: keyof AboutContent): string =>
		typeof source[field] === "string" ? (source[field] as string) : "";
	const list = (
		field: "specialties" | "specialtiesBn" | "affiliations" | "affiliationsBn",
	): string[] =>
		Array.isArray(source[field])
			? Array.from(
					new Set(
						source[field]
							?.filter(
								(item): item is string =>
									typeof item === "string" && item.trim() !== "",
							)
							.map((item) => item.trim()) ?? [],
					),
				)
			: [];
	const integer = (field: "yearsExperience" | "doctorCount"): number =>
		typeof source[field] === "number" && Number.isInteger(source[field])
			? (source[field] as number)
			: 0;
	return {
		visible: source.visible === true,
		clinicNameEn: text("clinicNameEn"),
		clinicNameBn: text("clinicNameBn"),
		descriptionEn: text("descriptionEn"),
		descriptionBn: text("descriptionBn"),
		yearsExperience: Math.max(0, Math.min(100, integer("yearsExperience"))),
		patientCount: text("patientCount"),
		doctorCount: Math.max(0, Math.min(1000, integer("doctorCount"))),
		specialties: list("specialties"),
		specialtiesBn: list("specialtiesBn"),
		affiliations: list("affiliations"),
		affiliationsBn: list("affiliationsBn"),
		homepageGalleryVisible: source.homepageGalleryVisible === true,
		homepageGalleryImageIds: Array.isArray(source.homepageGalleryImageIds)
			? Array.from(new Set(source.homepageGalleryImageIds.filter((id): id is number => Number.isInteger(id) && id > 0))).slice(0, 6)
			: [],
	};
}

export const CLINIC_SECTION_TYPES: ClinicPageSection["type"][] = [
	"introduction",
	"story",
	"mission_vision_values",
	"services",
	"facilities",
	"patient_care",
	"expectations",
	"team",
	"location_contact",
];

export function createEmptyClinicSection(
	type: ClinicPageSection["type"],
): ClinicPageSection {
	return {
		type,
		visible: false,
		headingEn: "",
		headingBn: "",
		descriptionEn: "",
		descriptionBn: "",
		galleryImageIds: [],
		items: [],
	};
}

export function normalizeClinicPage(value: unknown): ClinicPageContent {
	const source =
		value && typeof value === "object" && !Array.isArray(value)
			? (value as Partial<ClinicPageContent>)
			: {};
	const allowedTypes = new Set(CLINIC_SECTION_TYPES);
	const sections = Array.isArray(source.sections)
		? source.sections
				.filter((section): section is ClinicPageSection =>
					Boolean(section && typeof section === "object" && allowedTypes.has(section.type)),
				)
				.map((section) => ({
					...section,
					visible: section.visible === true,
					headingEn: typeof section.headingEn === "string" ? section.headingEn : "",
					headingBn: typeof section.headingBn === "string" ? section.headingBn : "",
					descriptionEn: typeof section.descriptionEn === "string" ? section.descriptionEn : "",
					descriptionBn: typeof section.descriptionBn === "string" ? section.descriptionBn : "",
					galleryImageIds: Array.isArray(section.galleryImageIds)
						? Array.from(new Set(section.galleryImageIds.filter((id): id is number => Number.isInteger(id))))
						: [],
					items: Array.isArray(section.items)
						? section.items.map((item, index) => ({
							id: typeof item.id === "string" ? item.id : `restored-${section.type}-${index}`,
							headingEn: typeof item.headingEn === "string" ? item.headingEn : "",
							headingBn: typeof item.headingBn === "string" ? item.headingBn : "",
							descriptionEn: typeof item.descriptionEn === "string" ? item.descriptionEn : "",
							descriptionBn: typeof item.descriptionBn === "string" ? item.descriptionBn : "",
						}))
						: [],
				}))
		: [];
	const completeSections = CLINIC_SECTION_TYPES.map((type) =>
		sections.find((section) => section.type === type) ?? createEmptyClinicSection(type),
	);
	return {
		visible: source.visible === true,
		pageTitleEn: typeof source.pageTitleEn === "string" ? source.pageTitleEn : "",
		pageTitleBn: typeof source.pageTitleBn === "string" ? source.pageTitleBn : "",
		introEn: typeof source.introEn === "string" ? source.introEn : "",
		introBn: typeof source.introBn === "string" ? source.introBn : "",
		homepageVisible: source.homepageVisible === true,
		homepageHeadingEn: typeof source.homepageHeadingEn === "string" ? source.homepageHeadingEn : "",
		homepageHeadingBn: typeof source.homepageHeadingBn === "string" ? source.homepageHeadingBn : "",
		homepageDescriptionEn: typeof source.homepageDescriptionEn === "string" ? source.homepageDescriptionEn : "",
		homepageDescriptionBn: typeof source.homepageDescriptionBn === "string" ? source.homepageDescriptionBn : "",
		homepageSectionTypes: Array.isArray(source.homepageSectionTypes)
			? Array.from(new Set(source.homepageSectionTypes.filter((type): type is ClinicPageSection["type"] => allowedTypes.has(type))))
			: [],
		homepageGalleryImageIds: Array.isArray(source.homepageGalleryImageIds)
			? Array.from(new Set(source.homepageGalleryImageIds.filter((id): id is number => Number.isInteger(id) && id > 0))).slice(0, 6)
			: [],
		sections: completeSections,
	};
}

export const EMPTY_CLINIC_PAGE: ClinicPageContent = {
	visible: false,
	pageTitleEn: "",
	pageTitleBn: "",
	introEn: "",
	introBn: "",
	homepageVisible: false,
	homepageHeadingEn: "",
	homepageHeadingBn: "",
	homepageDescriptionEn: "",
	homepageDescriptionBn: "",
	homepageSectionTypes: [],
	homepageGalleryImageIds: [],
	sections: CLINIC_SECTION_TYPES.map(createEmptyClinicSection),
};

export const publicContentService = {
	loadAbout: () =>
		get<{ about: AboutContent; revision: number; published_at: string | null }>(
			"/content/about.php",
		),
	loadClinicPage: () =>
		get<{
			page: ClinicPageContent | null;
			revision: number;
			published_at: string | null;
		}>("/content/clinic-page.php"),
	aboutAdmin: () =>
		get<{
			draft: PublicContentDocument<AboutContent> | null;
			published: PublicContentDocument<AboutContent> | null;
			versions: PublicContentVersion<AboutContent>[];
		}>("/content/about-admin.php"),
	saveAboutDraft: (content: AboutContent, revision?: number) =>
		post<{ draft: PublicContentDocument<AboutContent> }>(
			"/content/about-admin.php",
			{ action: "save_draft", content, revision },
		),
	publishAbout: (revision: number) =>
		post<{
			published: PublicContentDocument<AboutContent>;
			draft: PublicContentDocument<AboutContent>;
		}>("/content/about-admin.php", { action: "publish", revision }),
	restoreAboutVersion: (versionId: number, revision: number) =>
		post<{
			draft: PublicContentDocument<AboutContent>;
			restored_version: number;
		}>("/content/about-admin.php", {
			action: "restore",
			version_id: versionId,
			revision,
		}),
	clinicAdmin: () =>
		get<{
			draft: PublicContentDocument<ClinicPageContent> | null;
			published: PublicContentDocument<ClinicPageContent> | null;
			versions: PublicContentVersion<ClinicPageContent>[];
		}>("/content/clinic-page-admin.php"),
	saveClinicDraft: (content: ClinicPageContent, revision?: number) =>
		post<{ draft: PublicContentDocument<ClinicPageContent> }>(
			"/content/clinic-page-admin.php",
			{ action: "save_draft", content, revision },
		),
	publishClinic: (revision: number) =>
		post<{
			published: PublicContentDocument<ClinicPageContent>;
			draft: PublicContentDocument<ClinicPageContent>;
		}>("/content/clinic-page-admin.php", { action: "publish", revision }),
	restoreClinicVersion: (versionId: number, revision: number) =>
		post<{ draft: PublicContentDocument<ClinicPageContent>; restored_version: number }>(
			"/content/clinic-page-admin.php",
			{ action: "restore", version_id: versionId, revision },
		),
	publishedGalleryImages: () =>
		get<{
			images: ClinicGalleryImage[];
			pagination: { has_more: boolean };
		}>("/clinic-gallery/admin-list.php", {
			page: 1,
			limit: 100,
			status: "published",
			sort: "custom",
		}),
	selectedGalleryImages: (ids: number[]) =>
		get<{ images: ClinicGalleryImage[] }>("/content/gallery-selection.php", {
			ids: ids.join(","),
		}),
};
