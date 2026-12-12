import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useEmailAuth } from "@/hooks/useEmailAuth";
import {
	type AdminSection,
	canAccessAdminSection,
	getAdminPrincipal,
} from "@/lib/adminAccess";
import { AlertTriangle, Archive, FileUp, LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";

export function AdminAccessDenied() {
	return (
		<div className="mx-auto max-w-2xl p-6 sm:p-10">
			<Card>
				<CardHeader>
					<CardTitle>Access restricted</CardTitle>
					<CardDescription>
						This page is not available for the current account.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Button asChild>
						<a href="/Admin">Return to dashboard</a>
					</Button>
				</CardContent>
			</Card>
		</div>
	);
}

const unavailableSections: Partial<
	Record<AdminSection, { description: string; icon: typeof FileUp }>
> = {
	uploads: {
		description:
			"A centralized upload browser and moderation workflow is not implemented yet.",
		icon: FileUp,
	},
	archive: {
		description:
			"A general archive, restore, and deletion review workflow is not implemented yet.",
		icon: Archive,
	},
	roles: {
		description:
			"Role and permission administration is not implemented yet. Existing role permissions remain unchanged.",
		icon: LockKeyhole,
	},
};

const sectionTitles: Record<AdminSection, string> = {
	dashboard: "Dashboard",
	content: "Website Content Management",
	announcements: "Announcement Bar",
	footer: "Footer Management",
	classroom: "Classroom Management",
	cv: "CV Management",
	doctorProfiles: "Doctor Profile Management",
	staff: "Staff Authentication & Management",
	uploads: "File Upload Management",
	history: "Patient History Sheet Management",
	archive: "Delete & Archive Management",
	roles: "Roles & Permissions",
	audit: "Audit Logs",
	settings: "System Settings",
	administration: "Administration",
	navigation: "Navigation Management",
	publicNavigation: "Public Navigation Management",
};

export function AdminSectionPage({
	section,
	children,
}: {
	section: AdminSection;
	children?: ReactNode;
}) {
	const { currentDoctor } = useEmailAuth();
	const { admin, isAdmin: isContentAdmin } = useAdminAuth();
	const principal = getAdminPrincipal(
		isContentAdmin,
		currentDoctor?.role ?? admin?.role,
	);

	if (!canAccessAdminSection(principal, section)) {
		return <AdminAccessDenied />;
	}

	const unavailable = unavailableSections[section];
	if (unavailable) {
		const Icon = unavailable.icon;
		return (
			<div className="mx-auto max-w-4xl p-4 sm:p-6">
				<div className="mb-6">
					<p className="text-sm text-muted-foreground">Admin Control Panel</p>
					<h1 className="text-2xl font-bold">{sectionTitles[section]}</h1>
				</div>
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon className="size-5 text-muted-foreground" aria-hidden />
							Not implemented yet
						</CardTitle>
						<CardDescription>{unavailable.description}</CardDescription>
					</CardHeader>
					<CardContent className="flex items-start gap-2 text-sm text-muted-foreground">
						<AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
						No data or management actions are simulated on this page.
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="min-w-0">
			{section !== "dashboard" && section !== "content" && (
				<div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
					<p className="text-sm text-muted-foreground">Admin Control Panel</p>
					<h1 className="text-2xl font-bold">{sectionTitles[section]}</h1>
				</div>
			)}
			{children}
		</div>
	);
}
