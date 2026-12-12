export type AdminSection =
	| "dashboard"
	| "content"
	| "announcements"
	| "footer"
	| "classroom"
	| "cv"
	| "doctorProfiles"
	| "staff"
	| "uploads"
	| "history"
	| "archive"
	| "roles"
	| "audit"
	| "settings"
	| "administration"
	| "navigation"
	| "publicNavigation";

export type AdminPrincipal =
	| "content-admin"
	| "system-admin"
	| "super-admin"
	| "other";

export function canAccessAdminSection(
	principal: AdminPrincipal,
	section: AdminSection,
): boolean {
	if (principal === "system-admin") return true;
	if (principal === "super-admin") return section !== "announcements";
	return (
		principal === "content-admin" &&
		(section === "dashboard" ||
			section === "content" ||
			section === "footer" ||
			section === "doctorProfiles" ||
			section === "publicNavigation")
	);
}

export function getAdminPrincipal(
	isContentAdmin: boolean,
	currentRole: string | null | undefined,
): AdminPrincipal {
	if (currentRole === "super_admin") return "super-admin";
	if (["admin", "system_admin", "administrator"].includes(currentRole ?? "")) {
		return "system-admin";
	}
	if (["admin_content", "content_admin"].includes(currentRole ?? "")) {
		return "content-admin";
	}
	if (isContentAdmin && !currentRole) return "content-admin";
	return "other";
}

const adminSectionByPath: Record<string, AdminSection> = {
	"/Admin": "dashboard",
	"/Admin/Content": "content",
	"/Admin/Announcements": "announcements",
	"/Admin/Footer": "footer",
	"/Admin/Classroom": "classroom",
	"/Admin/CV": "cv",
	"/Admin/Administration": "administration",
	"/Admin/DoctorProfiles": "doctorProfiles",
	"/Admin/Staff": "staff",
	"/Admin/Uploads": "uploads",
	"/Admin/History": "history",
	"/Admin/Archive": "archive",
	"/Admin/Roles": "roles",
	"/Admin/Audit": "audit",
	"/Admin/Settings": "settings",
	"/Admin/Navigation": "navigation",
	"/Admin/PublicNavigation": "publicNavigation",
};

const contentAdminPaths = new Set([
	"/",
	"/Dashboard",
	"/Admin",
	"/Admin/Content",
	"/Admin/Footer",
	"/Admin/DoctorProfiles",
	"/Admin/PublicNavigation",
]);

export function canAccessAdminPath(
	principal: AdminPrincipal,
	pathname: string,
): boolean {
	if (principal === "content-admin") {
		return contentAdminPaths.has(pathname);
	}

	const section = adminSectionByPath[pathname];
	return !section || canAccessAdminSection(principal, section);
}
