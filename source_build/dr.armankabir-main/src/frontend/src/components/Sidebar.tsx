import {
	SidebarContent,
	SidebarFooter,
	Sidebar as SidebarFrame,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarTrigger,
	useSidebar,
} from "@/components/ui/sidebar";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useEmailAuth } from "@/hooks/useEmailAuth";
import { useNavigation } from "@/hooks/useNavigation";
import {
	type AdminSection,
	canAccessAdminSection,
	getAdminPrincipal,
} from "@/lib/adminAccess";
import type { StaffRole } from "@/types";
import { Link, useRouterState } from "@tanstack/react-router";
import {
	Activity,
	AlertCircle,
	Archive,
	BedDouble,
	Calculator,
	CalendarDays,
	ClipboardList,
	CreditCard,
	FileText,
	FlaskConical,
	Globe2,
	GraduationCap,
	LayoutDashboard,
	LockKeyhole,
	LogOut,
	Megaphone,
	PanelBottom,
	Receipt,
	RefreshCw,
	Settings,
	ShieldCheck,
	Stethoscope,
	Upload,
	Users,
	Wallet,
	X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type AppRoute =
	| "/Dashboard"
	| "/Patients"
	| "/Appointments"
	| "/Staff/Appointments"
	| "/WardRound"
	| "/BedManagement"
	| "/PatientProfile"
	| "/EmergencyPrescription"
	| "/InvestigationPayment"
	| "/OutstandingBalances"
	| "/AppointmentPayment"
	| "/ProcedurePayment"
	| "/OtherPayment"
	| "/TotalIncome"
	| "/Staff"
	| "/Settings"
	| "/MedicalCalculators"
	| "/AuditLog"
	| "/RegistrarDashboard"
	| "/Admin"
	| "/Admin/Content"
	| "/Admin/Announcements"
	| "/Admin/Footer"
	| "/Admin/Classroom"
	| "/Admin/CV"
	| "/Admin/Administration"
	| "/Admin/DoctorProfiles"
	| "/Admin/Staff"
	| "/Admin/Uploads"
	| "/Admin/History"
	| "/Admin/Archive"
	| "/Admin/Roles"
	| "/Admin/Audit"
	| "/Admin/Navigation"
	| "/Admin/PublicNavigation"
	| "/Admin/Settings";

function roleTitle(role: StaffRole) {
	return role
		.split("_")
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(" ");
}

const NAVIGATION_ICON_REGISTRY = {
	"layout-dashboard": LayoutDashboard,
	users: Users,
	"calendar-days": CalendarDays,
	activity: Activity,
	"bed-double": BedDouble,
	"clipboard-list": ClipboardList,
	"file-text": FileText,
	"flask-conical": FlaskConical,
	wallet: Wallet,
	"credit-card": CreditCard,
	receipt: Receipt,
	"shield-check": ShieldCheck,
	stethoscope: Stethoscope,
	settings: Settings,
	calculator: Calculator,
	"graduation-cap": GraduationCap,
	video: FileText,
	lock: LockKeyhole,
	"log-out": LogOut,
	globe2: Globe2,
	megaphone: Megaphone,
	"panel-bottom": PanelBottom,
	upload: Upload,
	archive: Archive,
} as const;

function SidebarNavigation() {
	const { currentDoctor, signOut } = useEmailAuth();
	const navigation = useNavigation();
	const { isMobile, setOpenMobile } = useSidebar();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const [isSigningOut, setIsSigningOut] = useState(false);
	const role = currentDoctor?.role ?? "staff";

	const handleSignOut = async () => {
		setIsSigningOut(true);
		try {
			await signOut();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not sign out.",
			);
		} finally {
			setIsSigningOut(false);
		}
	};

	return (
		<SidebarFrame collapsible="icon" variant="sidebar">
			<SidebarHeader className="flex-row items-center justify-between border-b border-sidebar-border px-3 py-3 group-data-[collapsible=icon]:justify-center">
				<div className="flex min-w-0 items-center gap-3 group-data-[collapsible=icon]:hidden">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
						AK
					</div>
					<div className="min-w-0">
						<p className="truncate text-sm font-semibold">Arman Care</p>
						<p className="truncate text-xs text-muted-foreground">
							Clinical workspace
						</p>
					</div>
				</div>
				<SidebarTrigger
					className="hidden shrink-0 md:inline-flex"
					aria-label="Collapse or expand sidebar"
					title="Collapse or expand sidebar"
				/>
				<button
					type="button"
					className="inline-flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent md:hidden"
					aria-label="Close navigation menu"
					onClick={() => setOpenMobile(false)}
				>
					<X className="size-4" aria-hidden="true" />
				</button>
			</SidebarHeader>
			<SidebarContent className="px-2 py-2">
				{navigation.isLoading ? (
					<div
						className="space-y-3 px-2 py-3"
						role="status"
						aria-label="Loading navigation"
					>
						{[1, 2, 3].map((row) => (
							<div
								key={row}
								className="h-8 animate-pulse rounded-md bg-sidebar-accent"
							/>
						))}
					</div>
				) : navigation.isError ? (
					<div className="m-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs">
						<div className="flex items-center gap-2 font-medium text-destructive">
							<AlertCircle className="size-4" aria-hidden="true" />
							Navigation unavailable
						</div>
						<button
							type="button"
							className="mt-3 inline-flex items-center gap-1 rounded-md border px-2 py-1"
							onClick={() => void navigation.refetch()}
						>
							<RefreshCw className="size-3" aria-hidden="true" />
							Retry
						</button>
					</div>
				) : (
					navigation.data?.sections.map((section) =>
						section.items.length > 0 ? (
							<SidebarGroup key={section.key} className="py-1">
								<SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
									{section.label}
								</SidebarGroupLabel>
								<SidebarGroupContent>
									<SidebarMenu>
										{section.items.map((item) => {
											const Icon =
												NAVIGATION_ICON_REGISTRY[
													item.icon as keyof typeof NAVIGATION_ICON_REGISTRY
												] ?? LayoutDashboard;
											const isActive =
												pathname === item.route ||
												(item.route === "/PatientProfile" &&
													pathname === "/Visit");

											return (
												<SidebarMenuItem key={item.key}>
													<SidebarMenuButton
														asChild
														isActive={isActive}
														tooltip={item.label}
													>
														<Link
															to={item.route as AppRoute}
															aria-current={isActive ? "page" : undefined}
															onClick={() => {
																if (isMobile) setOpenMobile(false);
															}}
														>
															<Icon
																className="size-4 shrink-0"
																aria-hidden="true"
															/>
															<span>{item.label}</span>
														</Link>
													</SidebarMenuButton>
												</SidebarMenuItem>
											);
										})}
									</SidebarMenu>
								</SidebarGroupContent>
							</SidebarGroup>
						) : null,
					)
				)}
			</SidebarContent>
			<SidebarFooter className="border-t border-sidebar-border p-3">
				<div className="mb-2 min-w-0 group-data-[collapsible=icon]:hidden">
					<p className="truncate text-sm font-medium">
						{currentDoctor?.full_name ?? "Signed in"}
					</p>
					<p className="truncate text-xs capitalize text-muted-foreground">
						{roleTitle(role)}
					</p>
				</div>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							type="button"
							disabled={isSigningOut}
							tooltip="Sign out"
							onClick={() => void handleSignOut()}
						>
							<LogOut className="size-4 shrink-0" aria-hidden="true" />
							<span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</SidebarFrame>
	);
}

type AdminNavigationItem =
	| {
			section: AdminSection;
			title: string;
			to: AppRoute;
			icon: typeof LayoutDashboard;
	  }
	| { section: "logout"; title: string; icon: typeof LayoutDashboard };

const ADMIN_NAVIGATION: AdminNavigationItem[] = [
	{
		section: "dashboard",
		title: "Dashboard",
		to: "/Admin",
		icon: LayoutDashboard,
	},
	{
		section: "content",
		title: "Website Content Management",
		to: "/Admin/Content",
		icon: Globe2,
	},
	{
		section: "announcements",
		title: "Announcement Bar",
		to: "/Admin/Announcements",
		icon: Megaphone,
	},
	{
		section: "footer",
		title: "Footer Management",
		to: "/Admin/Footer",
		icon: PanelBottom,
	},
	{
		section: "classroom",
		title: "Classroom Management",
		to: "/Admin/Classroom",
		icon: GraduationCap,
	},
	{
		section: "cv",
		title: "CV Management",
		to: "/Admin/CV",
		icon: FileText,
	},
	{
		section: "doctorProfiles",
		title: "Doctor Profiles",
		to: "/Admin/DoctorProfiles",
		icon: Stethoscope,
	},
	{
		section: "staff",
		title: "Staff Authentication & Management",
		to: "/Admin/Staff",
		icon: Users,
	},
	{
		section: "uploads",
		title: "File Upload Management",
		to: "/Admin/Uploads",
		icon: Upload,
	},
	{
		section: "history",
		title: "Patient History Sheet Management",
		to: "/Admin/History",
		icon: ClipboardList,
	},
	{
		section: "archive",
		title: "Delete & Archive Management",
		to: "/Admin/Archive",
		icon: Archive,
	},
	{
		section: "roles",
		title: "Roles & Permissions",
		to: "/Admin/Roles",
		icon: LockKeyhole,
	},
	{
		section: "administration",
		title: "Administrators",
		to: "/Admin/Administration",
		icon: ShieldCheck,
	},
	{
		section: "navigation",
		title: "Navigation Management",
		to: "/Admin/Navigation",
		icon: PanelBottom,
	},
	{
		section: "audit",
		title: "Audit Logs",
		to: "/Admin/Audit",
		icon: Activity,
	},
	{
		section: "settings",
		title: "System Settings",
		to: "/Admin/Settings",
		icon: Settings,
	},
	{ section: "logout", title: "Logout", icon: LogOut },
];

function AdminSidebarNavigation() {
	const { currentDoctor, signOut } = useEmailAuth();
	const { admin, isAdmin: isContentAdmin, adminLogout } = useAdminAuth();
	const { isMobile, setOpenMobile } = useSidebar();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const [isSigningOut, setIsSigningOut] = useState(false);
	const principal = getAdminPrincipal(
		isContentAdmin,
		currentDoctor?.role ?? admin?.role,
	);
	const displayName =
		currentDoctor?.role === "admin"
			? currentDoctor.full_name
			: (admin?.display_name ?? admin?.username ?? "Administrator");

	const handleSignOut = async () => {
		setIsSigningOut(true);
		try {
			if (currentDoctor?.role === "admin") {
				await signOut();
			} else if (isContentAdmin) {
				await adminLogout();
			}
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not sign out.",
			);
		} finally {
			setIsSigningOut(false);
		}
	};

	return (
		<SidebarFrame collapsible="icon" variant="sidebar">
			<SidebarHeader className="flex-row items-center justify-between border-b border-sidebar-border px-3 py-3 group-data-[collapsible=icon]:justify-center">
				<div className="flex min-w-0 items-center gap-3 group-data-[collapsible=icon]:hidden">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
						AK
					</div>
					<div className="min-w-0">
						<p className="truncate text-sm font-semibold">Arman Care</p>
						<p className="truncate text-xs text-muted-foreground">
							Admin Control Panel
						</p>
					</div>
				</div>
				<SidebarTrigger
					className="hidden shrink-0 md:inline-flex"
					aria-label="Collapse or expand sidebar"
					title="Collapse or expand sidebar"
				/>
				<button
					type="button"
					className="inline-flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent md:hidden"
					aria-label="Close navigation menu"
					onClick={() => setOpenMobile(false)}
				>
					<X className="size-4" aria-hidden="true" />
				</button>
			</SidebarHeader>
			<SidebarContent className="px-2 py-2">
				<SidebarGroup className="py-1">
					<SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
						{principal === "system-admin" || principal === "super-admin"
							? "System Administration"
							: "Website"}
					</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{ADMIN_NAVIGATION.filter(
								(item) =>
									item.section === "logout" ||
									canAccessAdminSection(principal, item.section),
							).map((item) => {
								const Icon = item.icon;
								const isActive =
									item.section !== "logout" &&
									(item.to === "/Admin"
										? pathname === "/Admin" || pathname === "/Dashboard"
										: pathname === item.to);

								return (
									<SidebarMenuItem key={item.section}>
										{item.section === "logout" ? (
											<SidebarMenuButton
												type="button"
												disabled={isSigningOut}
												tooltip={item.title}
												onClick={() => void handleSignOut()}
											>
												<Icon className="size-4 shrink-0" aria-hidden="true" />
												<span>
													{isSigningOut ? "Signing out…" : item.title}
												</span>
											</SidebarMenuButton>
										) : (
											<SidebarMenuButton
												asChild
												isActive={isActive}
												tooltip={item.title}
											>
												<Link
													to={item.to}
													aria-current={isActive ? "page" : undefined}
													onClick={() => {
														if (isMobile) setOpenMobile(false);
													}}
												>
													<Icon
														className="size-4 shrink-0"
														aria-hidden="true"
													/>
													<span>{item.title}</span>
												</Link>
											</SidebarMenuButton>
										)}
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter className="border-t border-sidebar-border p-3">
				<div className="mb-2 min-w-0 group-data-[collapsible=icon]:hidden">
					<p className="truncate text-sm font-medium">{displayName}</p>
					<p className="truncate text-xs text-muted-foreground">
						{principal === "system-admin"
							? "Full System Admin"
							: "Content Admin"}
					</p>
				</div>
			</SidebarFooter>
		</SidebarFrame>
	);
}

export function Sidebar() {
	const { currentDoctor } = useEmailAuth();
	const { isAdmin: isContentAdmin } = useAdminAuth();
	if (currentDoctor?.role === "admin" || (!currentDoctor && isContentAdmin)) {
		return <AdminSidebarNavigation />;
	}
	return <SidebarNavigation />;
}
