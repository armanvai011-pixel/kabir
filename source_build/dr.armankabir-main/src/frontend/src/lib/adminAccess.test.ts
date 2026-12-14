import { describe, expect, it } from "vitest";
import {
	type AdminSection,
	canAccessAdminPath,
	canAccessAdminSection,
	getAdminPrincipal,
} from "./adminAccess";

const adminSections: AdminSection[] = [
	"dashboard",
	"content",
	"announcements",
	"staff",
	"uploads",
	"history",
	"archive",
	"roles",
	"audit",
	"settings",
];

describe("admin section access", () => {
	it("limits Content Admin to dashboard and website content", () => {
		expect(
			adminSections.filter((section) =>
				canAccessAdminSection("content-admin", section),
			),
		).toEqual(["dashboard", "content"]);
		expect(canAccessAdminSection("content-admin", "staff")).toBe(false);
		expect(canAccessAdminSection("content-admin", "history")).toBe(false);
		expect(canAccessAdminSection("content-admin", "settings")).toBe(false);
	});

	it("allows system admins to access the configured admin sections", () => {
		for (const section of adminSections) {
			expect(canAccessAdminSection("system-admin", section)).toBe(true);
		}
	});

	it("denies admin sections to other principals", () => {
		for (const section of adminSections) {
			expect(canAccessAdminSection("other", section)).toBe(false);
		}
	});

	it("resolves Content Admin and Full System Admin as separate principals", () => {
		expect(getAdminPrincipal(true, null)).toBe("content-admin");
		expect(getAdminPrincipal(false, "admin")).toBe("system-admin");
		expect(getAdminPrincipal(true, "super_admin")).toBe("super-admin");
		expect(getAdminPrincipal(true, "system_admin")).toBe("system-admin");
		expect(getAdminPrincipal(true, "doctor")).toBe("other");
	});

	it("blocks Content Admin direct URLs outside the approved routes", () => {
		expect(canAccessAdminPath("content-admin", "/Admin/Content")).toBe(true);
		expect(canAccessAdminPath("content-admin", "/Admin/Announcements")).toBe(
			false,
		);
		expect(canAccessAdminPath("content-admin", "/Admin/Staff")).toBe(false);
		expect(canAccessAdminPath("content-admin", "/Patients")).toBe(false);
		expect(canAccessAdminPath("content-admin", "/Settings")).toBe(false);
		expect(canAccessAdminPath("content-admin", "/MedicalCalculators")).toBe(
			false,
		);
		expect(canAccessAdminPath("system-admin", "/Admin/Settings")).toBe(true);
		expect(canAccessAdminPath("super-admin", "/Admin/Announcements")).toBe(
			true,
		);
		expect(canAccessAdminPath("super-admin", "/Admin/Settings")).toBe(true);
		expect(canAccessAdminPath("other", "/Admin/Settings")).toBe(false);
	});

	it("allows Super Admin and System Admin announcement management, but denies Content Admin", () => {
		expect(canAccessAdminSection("super-admin", "announcements")).toBe(true);
		expect(canAccessAdminSection("content-admin", "announcements")).toBe(false);
		expect(canAccessAdminSection("system-admin", "announcements")).toBe(true);
	});
});
