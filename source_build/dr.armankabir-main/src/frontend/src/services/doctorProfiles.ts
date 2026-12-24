import { get, post, upload } from "@/lib/apiClient";

export interface DoctorProfile {
	id?: number;
	doctor_id?: number;
	user_id?: number | null;
	link_status?: "linked" | "unlinked";
	linked_email?: string;
	linked_account_name?: string;
	linked_account_active?: boolean | number;
	linked_email_verified_at?: string | null;
	link_history?: DoctorProfileLinkHistoryEntry[];
	display_name?: string;
	professional_title?: string;
	profile_status?:
		| "draft"
		| "pending"
		| "published"
		| "unpublished"
		| "suspended"
		| "archived"
		| "trashed";
	slug: string;
	doctor_key?: string;
	name: string;
	name_bn?: string;
	designation?: string;
	designation_bn?: string;
	specialty?: string;
	specialty_bn?: string;
	short_qualifications?: string;
	short_qualifications_bn?: string;
	short_bio?: string;
	short_bio_bn?: string;
	full_bio?: string;
	full_bio_bn?: string;
	photograph_url?: string;
	years_experience?: number;
	workplace?: string;
	workplace_bn?: string;
	chamber_name?: string;
	chamber_address?: string;
	chamber_address_bn?: string;
	appointment_instructions?: string;
	appointment_instructions_bn?: string;
	public_contact?: string;
	account_email?: string;
	presentation_level?: "basic" | "complete" | "featured";
	status?:
		| "draft"
		| "pending"
		| "published"
		| "unpublished"
		| "archived"
		| "trashed";
	homepage_visible?: boolean | number;
	is_featured?: boolean | number;
	display_order?: number;
	cv?: { id: number; pdf_path: string } | null;
	chambers?: Array<{
		id: number;
		name_en?: string;
		name_bn?: string;
		address_en?: string;
		address_bn?: string;
		phone?: string;
		emergency_phone?: string;
		visiting_days?: string;
		opens_at?: string;
		closes_at?: string;
		latitude?: number;
		longitude?: number;
		google_maps_url?: string;
		appointment_instructions?: string;
		appointment_instructions_bn?: string;
		is_active?: boolean | number;
		display_order?: number;
	}>;
}

export interface DoctorProfileLinkHistoryEntry {
	id: number;
	doctor_profile_id: number;
	requested_by_user_id: number;
	requested_email: string;
	status: "pending" | "approved" | "rejected" | "revoked";
	requested_at: string;
	decided_by_user_id?: number | null;
	decided_at?: string | null;
	decision_note?: string | null;
	requester_name?: string;
	decider_name?: string;
	profile_name?: string;
	profile_slug?: string;
}

export interface DoctorProfileLinkStatus {
	profile: {
		doctor_profile_id: number;
		slug: string;
		name: string;
		status: string;
	} | null;
	request: {
		id: number;
		doctor_profile_id: number;
		profile_name: string;
		profile_slug: string;
		status: DoctorProfileLinkHistoryEntry["status"];
		requested_at: string;
		decided_at?: string | null;
		decision_note?: string | null;
	} | null;
	email_verified: boolean;
}

export function normalizeDoctorProfile(profile: DoctorProfile): DoctorProfile {
	const doctorId = profile.doctor_id ?? profile.id;
	return {
		...profile,
		id: doctorId,
		doctor_id: doctorId,
		display_name: profile.name?.trim() || profile.display_name || "",
		professional_title:
			profile.professional_title ?? profile.designation ?? profile.specialty,
		profile_status:
			profile.profile_status ??
			(profile.status as DoctorProfile["profile_status"]),
	};
}

export function findDoctorProfileById(
	profiles: DoctorProfile[],
	selectedId: string | number,
): DoctorProfile | null {
	const id = Number(selectedId);
	if (!Number.isInteger(id) || id < 1) return null;
	return profiles.find((profile) => profile.id === id) ?? null;
}

export const doctorProfileService = {
	publicList: async () => {
		const result = await get<{ doctors: DoctorProfile[] }>(
			"/doctor-profiles/public-list.php",
		);
		return { doctors: (result.doctors ?? []).map(normalizeDoctorProfile) };
	},
	publicDetail: (slugOrId: string | number) =>
		get<{ doctor: DoctorProfile }>(
			"/doctor-profiles/public-detail.php",
			typeof slugOrId === "number"
				? { doctor_id: slugOrId }
				: { slug: slugOrId },
		).then((result) => ({ doctor: normalizeDoctorProfile(result.doctor) })),
	adminList: async () => {
		const result = await get<{
			doctors: DoctorProfile[];
			link_requests: DoctorProfileLinkHistoryEntry[];
			link_history: DoctorProfileLinkHistoryEntry[];
		}>(
			"/doctor-profiles/admin-list.php",
		);
		return {
			doctors: (result.doctors ?? []).map(normalizeDoctorProfile),
			linkRequests: result.link_requests ?? [],
			linkHistory: result.link_history ?? [],
		};
	},
	save: (profile: Partial<DoctorProfile>) =>
		post<{ id: number; slug: string }>("/doctor-profiles/save.php", profile),
	status: (
		id: number,
		action:
			| "publish"
			| "unpublish"
			| "suspend"
			| "unsuspend"
			| "archive"
			| "restore"
			| "trash",
	) => post("/doctor-profiles/status.php", { id, action }),
	migrate: (profiles?: Partial<DoctorProfile>[]) =>
		post<{ migrated: Record<string, string> }>("/doctor-profiles/migrate.php", {
			profiles,
		}),
	uploadPhoto: (file: File) => {
		const form = new FormData();
		form.append("photo", file);
		return upload<{ url: string }>("/doctor-profiles/upload-photo.php", form);
	},
	permanentDelete: (id: number) =>
		post("/doctor-profiles/permanent-delete.php", { id, confirm: true }),
	saveChamber: (chamber: Record<string, unknown>) =>
		post<{ id: number; chamber?: Record<string, unknown> }>("/doctor-profiles/chamber-save.php", chamber),
	linkStatus: () =>
		get<DoctorProfileLinkStatus>("/doctor-profiles/link-status.php"),
	requestLink: (doctorProfileId: number) =>
		post<{ request_id: number; status: string }>(
			"/doctor-profiles/link-request.php",
			{ doctor_profile_id: doctorProfileId },
		),
	linkAction: (
		action: "approve" | "reject" | "unlink",
		options: { requestId?: number; doctorProfileId?: number; note?: string },
	) =>
		post("/doctor-profiles/link-action.php", {
			action,
			request_id: options.requestId,
			doctor_profile_id: options.doctorProfileId,
			note: options.note,
		}),
};
