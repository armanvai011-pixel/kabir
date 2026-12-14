import { get, post, upload } from "@/lib/apiClient";

export type AnnouncementType =
	| "general"
	| "important"
	| "emergency"
	| "holiday"
	| "appointment"
	| "event"
	| "medical"
	| "custom";
export type DisplayStyle = "popup" | "bar" | "both";
export type DismissalMode =
	| "every_visit"
	| "session"
	| "until_dismissed"
	| "until_expiration"
	| "after_duration";
export type AnnouncementStatus = "draft" | "published" | "archived";

export interface HomepageAnnouncementRecord {
	id: number;
	title_en: string;
	title_bn: string | null;
	message_en: string;
	message_bn: string | null;
	image_path: string | null;
	announcement_type: AnnouncementType;
	display_style: DisplayStyle;
	button_text_en: string | null;
	button_text_bn: string | null;
	button_url: string | null;
	priority: number;
	display_order: number;
	is_enabled: number | boolean;
	is_published: number | boolean;
	status: AnnouncementStatus;
	published_at: string | null;
	start_at: string | null;
	expires_at: string | null;
	dismissal_mode: DismissalMode;
	dismissal_duration: number;
	created_at?: string;
	updated_at?: string;
	revision?: number;
	effective_status?: "draft" | "published" | "scheduled" | "expired" | "archived" | "disabled";
}

export const announcementService = {
	listPublic: () =>
		get<{ announcements: HomepageAnnouncementRecord[] }>(
			"/announcements/public.php",
		),
	getPublic: (id: number) =>
		get<{ announcement: HomepageAnnouncementRecord }>(
			`/announcements/public-detail.php?id=${id}`,
		),
	listAdmin: () =>
		get<{ announcements: HomepageAnnouncementRecord[] }>(
			"/announcements/admin-list.php",
		),
	preview: (id: number) =>
		get<{ announcement: HomepageAnnouncementRecord }>(
			`/announcements/preview.php?id=${id}`,
		),
	save: (record: Partial<HomepageAnnouncementRecord>) =>
		post<{ id: number }>("/announcements/save.php", record),
	remove: (id: number) =>
		post<{ id: number }>("/announcements/delete.php", { id }),
	publish: (id: number, is_published: boolean) =>
		post<{ id: number; is_published: number }>("/announcements/publish.php", {
			id,
			is_published,
		}),
	toggle: (id: number, is_enabled: boolean) =>
		post<{ id: number; is_enabled: number }>("/announcements/toggle.php", {
			id,
			is_enabled,
		}),
	schedule: (id: number, start_at: string) =>
		post<{ id: number; status: "scheduled"; start_at: string }>(
			"/announcements/schedule.php",
			{ id, start_at },
		),
	archive: (id: number) =>
		post<{ id: number; status: "archived" }>("/announcements/archive.php", {
			id,
		}),
	restore: (id: number) =>
		post<{ id: number; status: "draft" }>("/announcements/archive.php", {
			id,
			restore: true,
		}),
	uploadImage: (file: File) => {
		const form = new FormData();
		form.append("image", file);
		return upload<{ path: string; url: string }>(
			"/announcements/upload-image.php",
			form,
		);
	},
};
