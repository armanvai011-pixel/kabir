import AboutContentAdmin from "@/components/AboutContentAdmin";
import AdminFrontPagePanel from "@/components/AdminFrontPagePanel";
import AdminVideoLibrary from "@/components/AdminVideoLibrary";
import ClinicPageAdmin from "@/components/ClinicPageAdmin";
import GallerySection from "@/components/GallerySection";
import TestimonialsSection from "@/components/TestimonialsSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { Globe2, Images, MessageSquareQuote, Video } from "lucide-react";

export default function ContentAdminDashboard() {
	const { admin } = useAdminAuth();
	const canManageHero = [
		"super_admin",
		"system_admin",
		"admin",
		"administrator",
	].includes(admin?.role ?? "");
	const {
		config,
		updateHero,
		updateAbout,
		updateFooter,
		updateEmergencyContacts,
		updateFAQs,
		resetSection,
		saveStatus,
		isLoading,
		isError,
	} = useSiteConfig();

	return (
		<div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
			<header className="space-y-2">
				<p className="text-sm font-medium text-primary">Content Admin</p>
				<h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
					Website Content Management
				</h1>
				<p className="max-w-3xl text-sm text-muted-foreground">
					Manage approved public website content. Clinical records, staff
					management, billing, and system settings are not available in this
					workspace.
				</p>
			</header>

			{isLoading && (
				<output aria-live="polite" className="text-sm text-muted-foreground">
					Loading website content…
				</output>
			)}
			{isError && (
				<p role="alert" className="text-sm text-destructive">
					Could not load website content. Existing saved content has not been
					changed.
				</p>
			)}

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{[
					{ title: "Homepage sections", icon: Globe2 },
					{ title: "Educational videos", icon: Video },
					{ title: "Website gallery", icon: Images },
					{ title: "Testimonials", icon: MessageSquareQuote },
				].map(({ title, icon: Icon }) => (
					<Card key={title}>
						<CardHeader className="flex-row items-center gap-3 space-y-0 pb-2">
							<Icon className="size-5 text-primary" aria-hidden="true" />
							<CardTitle className="text-sm">{title}</CardTitle>
						</CardHeader>
						<CardContent className="text-xs text-muted-foreground">
							Edit public-facing website content using the existing content
							tools.
						</CardContent>
					</Card>
				))}
			</div>

			<section aria-label="Homepage sections">
				<AdminFrontPagePanel
					config={config}
					updateHero={updateHero}
					updateAbout={updateAbout}
					updateFooter={updateFooter}
					updateEmergencyContacts={updateEmergencyContacts}
					updateFAQs={updateFAQs}
					resetSection={resetSection}
					saveStatus={saveStatus}
					allowPasswordChange={false}
					canManageHero={canManageHero}
				/>
			</section>

			<section id="about-content" aria-label="Homepage About content">
				<AboutContentAdmin />
			</section>

			<section id="clinic-page" aria-label="Clinic page content">
				<ClinicPageAdmin />
			</section>

			<section aria-label="Educational videos">
				<AdminVideoLibrary />
			</section>

			<section id="gallery" aria-label="Website gallery">
				<GallerySection isAdmin />
			</section>

			<section id="testimonials" aria-label="Website testimonials">
				<TestimonialsSection isAdmin />
			</section>
		</div>
	);
}
