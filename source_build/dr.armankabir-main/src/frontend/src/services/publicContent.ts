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
};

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

export const EMPTY_CLINIC_PAGE: ClinicPageContent = {
	visible: false,
	pageTitleEn: "",
	pageTitleBn: "",
	introEn: "",
	introBn: "",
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
