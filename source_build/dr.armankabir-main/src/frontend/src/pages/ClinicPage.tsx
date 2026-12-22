import HomepageFooter from "@/components/HomepageFooter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { ClinicGalleryImage } from "@/services/clinicGallery";
import {
	type DoctorProfile,
	doctorProfileService,
} from "@/services/doctorProfiles";
import {
	type ClinicPageContent,
	type ClinicPageSection,
	publicContentService,
	normalizeClinicPage,
} from "@/services/publicContent";
import {
	ArrowRight,
	Building2,
	CalendarDays,
	HeartHandshake,
	Loader2,
	MapPin,
	ShieldCheck,
	Sparkles,
	Stethoscope,
	Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const sectionIcons: Record<ClinicPageSection["type"], typeof Building2> = {
	introduction: Building2,
	story: Sparkles,
	mission_vision_values: ShieldCheck,
	services: Stethoscope,
	facilities: Building2,
	patient_care: HeartHandshake,
	expectations: Users,
	team: Users,
	location_contact: MapPin,
};

function text(
	language: "en" | "bn",
	en: string,
	bn: string,
	fallback = "",
): string {
	return (language === "bn" ? bn : en) || fallback;
}

function ClinicSection({
	section,
	language,
	images,
}: {
	section: ClinicPageSection;
	language: "en" | "bn";
	images: ClinicGalleryImage[];
}) {
	if (!section.visible) return null;
	const heading = text(language, section.headingEn, section.headingBn);
	const description = text(
		language,
		section.descriptionEn,
		section.descriptionBn,
	);
	const sectionImages = section.galleryImageIds
		.map((id) => images.find((image) => image.id === id))
		.filter((image): image is ClinicGalleryImage => Boolean(image));
	const Icon = sectionIcons[section.type];
	if (
		!heading &&
		!description &&
		section.items.length === 0 &&
		sectionImages.length === 0
	) {
		return null;
	}

	return (
		<section className="px-4 py-12 sm:px-6 sm:py-16">
			<div className="mx-auto max-w-6xl">
				<div className="mb-8 max-w-3xl">
					<div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
						<Icon className="size-5" aria-hidden="true" />
					</div>
					{heading && (
						<h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
							{heading}
						</h2>
					)}
					{description && (
						<p className="mt-4 text-base leading-8 text-slate-600">
							{description}
						</p>
					)}
				</div>

				{section.items.length > 0 && (
					<div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
						{section.items.map((item, index) => (
							<Card
								key={`${section.type}-${index}`}
								className="rounded-3xl border-sky-100 shadow-[0_18px_45px_-28px_rgba(15,55,72,.45)]"
							>
								<CardContent className="p-6">
									<h3 className="font-display text-xl font-bold text-slate-900">
										{text(language, item.headingEn, item.headingBn)}
									</h3>
									<p className="mt-3 text-sm leading-7 text-slate-600">
										{text(language, item.descriptionEn, item.descriptionBn)}
									</p>
								</CardContent>
							</Card>
						))}
					</div>
				)}

				{sectionImages.length > 0 && (
					<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{sectionImages.map((image) => (
							<figure
								key={image.id}
								className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-[0_18px_45px_-28px_rgba(15,55,72,.45)]"
							>
								<img
									src={image.image_url ?? image.thumbnail_url ?? ""}
									alt={image.alt_text || image.caption || image.title}
									className="aspect-[4/3] w-full object-cover"
									onError={(event)=>{event.currentTarget.style.display="none";}}
								/>
								{(image.caption || image.caption_bn) && (
									<figcaption className="p-4 text-sm text-slate-600">
										{text(language, image.caption, image.caption_bn)}
									</figcaption>
								)}
							</figure>
						))}
					</div>
				)}
			</div>
		</section>
	);
}

interface ClinicPageProps {
	previewContent?: ClinicPageContent;
	previewImages?: ClinicGalleryImage[];
}

export default function ClinicPage({
	previewContent,
	previewImages,
}: ClinicPageProps = {}) {
	const { language } = useLanguage();
	const [page, setPage] = useState<ClinicPageContent | null>(
		previewContent ?? null,
	);
	const [images, setImages] = useState<ClinicGalleryImage[]>(
		previewImages ?? [],
	);
	const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		if (previewContent) {
			let active = true;
			setPage(normalizeClinicPage(previewContent));
			setImages(previewImages ?? []);
			void doctorProfileService
				.publicList()
				.then((result) => {
					if (active) setDoctors(result.doctors);
				})
				.catch((loadError) => {
					if (active) {
						setError(
							loadError instanceof Error
								? loadError.message
								: "Could not load the medical team.",
						);
					}
				});
			setLoading(false);
			return () => {
				active = false;
			};
		}
		let active = true;
		const load = async () => {
			try {
				const result = await publicContentService.loadClinicPage();
				if (!active) return;
				setPage(result.page ? normalizeClinicPage(result.page) : null);
				const ids = Array.from(
					new Set(
						(result.page?.sections ?? []).flatMap(
							(section) => section.galleryImageIds,
						),
					),
				);
				const [galleryResult, doctorResult] = await Promise.all([
					ids.length > 0
						? publicContentService.selectedGalleryImages(ids)
						: Promise.resolve({ images: [] }),
					doctorProfileService.publicList(),
				]);
				if (!active) return;
				setImages(galleryResult.images);
				setDoctors(doctorResult.doctors);
			} catch (loadError) {
				if (active) {
					setError(
						loadError instanceof Error
							? loadError.message
							: "Could not load the clinic page.",
					);
				}
			} finally {
				if (active) setLoading(false);
			}
		};
		void load();
		return () => {
			active = false;
		};
	}, [previewContent, previewImages]);

	const visibleSections = useMemo(
		() => page?.sections.filter((section) => section.visible) ?? [],
		[page],
	);
	const teamSection = visibleSections.find(
		(section) => section.type === "team",
	);

	if (loading) {
		return (
			<main className="flex min-h-[60vh] items-center justify-center">
				<Loader2
					className="size-8 animate-spin text-teal-700"
					aria-label="Loading clinic page"
				/>
			</main>
		);
	}

	if (error) {
		return (
			<main className="mx-auto max-w-3xl px-4 py-20 text-center">
				<p
					role="alert"
					className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"
				>
					{error}
				</p>
			</main>
		);
	}

	if (!page?.visible) {
		return (
			<main className="mx-auto max-w-3xl px-4 py-20 text-center">
				<Building2
					className="mx-auto size-12 text-teal-700"
					aria-hidden="true"
				/>
				<h1 className="mt-5 font-display text-3xl font-bold text-slate-900">
					Clinic information is not published yet
				</h1>
				<Button asChild className="mt-6 rounded-full">
					<a href="/">Return to homepage</a>
				</Button>
			</main>
		);
	}

	return (
		<main className="min-h-screen bg-white text-slate-900">
			<header className="border-b border-sky-100 bg-white/95">
				<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
					<a
						href="/"
						className="flex items-center gap-2 font-display font-bold text-slate-900"
					>
						<span className="flex size-9 items-center justify-center rounded-xl bg-teal-700 text-white">
							<Stethoscope className="size-5" aria-hidden="true" />
						</span>
						Dr. Arman Kabir&apos;s Care
					</a>
					<Button asChild variant="outline" className="rounded-full">
						<a href="/Appointments">Appointments</a>
					</Button>
				</div>
			</header>

			<section className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50 to-teal-50 px-4 py-16 sm:px-6 sm:py-24">
				<div
					className="absolute -right-24 -top-24 size-80 rounded-full border border-teal-100 bg-teal-100/30"
					aria-hidden="true"
				/>
				<div className="relative mx-auto max-w-6xl">
					<Badge className="bg-white text-teal-700 shadow-sm">Our Clinic</Badge>
					<h1 className="mt-6 max-w-4xl font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
						{text(language, page.pageTitleEn, page.pageTitleBn)}
					</h1>
					<p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
						{text(language, page.introEn, page.introBn)}
					</p>
					<Button asChild size="lg" className="mt-8 rounded-full">
						<a href="/Appointments" className="gap-2">
							<CalendarDays className="size-4" aria-hidden="true" />
							Book an appointment
							<ArrowRight className="size-4" aria-hidden="true" />
						</a>
					</Button>
				</div>
			</section>

			{visibleSections.map((section) => (
				<ClinicSection
					key={section.type}
					section={section}
					language={language}
					images={images}
				/>
			))}

			{teamSection && doctors.length > 0 && (
				<section className="bg-sky-50/70 px-4 py-12 sm:px-6 sm:py-16">
					<div className="mx-auto max-w-6xl">
						<h2 className="font-display text-3xl font-bold text-slate-900">
							{text(language, teamSection.headingEn, teamSection.headingBn) ||
								"Medical Team"}
						</h2>
						<div className="mt-8 grid gap-5 md:grid-cols-2">
							{doctors.map((doctor) => (
								<Card
									key={doctor.id ?? doctor.slug}
									className="rounded-3xl border-sky-100 bg-white shadow-sm"
								>
									<CardContent className="flex gap-5 p-6">
										{doctor.photograph_url ? (
											<img
												src={doctor.photograph_url}
												alt={doctor.name}
												className="size-20 rounded-2xl object-cover"
											/>
										) : (
											<div className="flex size-20 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
												<Stethoscope className="size-7" aria-hidden="true" />
											</div>
										)}
										<div>
											<h3 className="font-display text-xl font-bold text-slate-900">
												{doctor.name}
											</h3>
											<p className="mt-1 text-sm text-teal-700">
												{doctor.designation || doctor.specialty}
											</p>
											<Button asChild variant="link" className="mt-2 px-0">
												<a href={`/doctors/${encodeURIComponent(doctor.slug)}`}>
													View profile
												</a>
											</Button>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</div>
				</section>
			)}

			<section className="bg-slate-900 px-4 py-14 text-white sm:px-6">
				<div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-300">
							Appointments
						</p>
						<h2 className="mt-2 font-display text-3xl font-bold">
							Schedule your visit
						</h2>
					</div>
					<Button
						asChild
						size="lg"
						variant="secondary"
						className="rounded-full"
					>
						<a href="/Appointments">Go to appointment booking</a>
					</Button>
				</div>
			</section>

			<HomepageFooter
				onLoginClick={() => {
					window.location.href = "/login";
				}}
				onAdminLoginClick={() => {
					window.location.href = "/login?portal=admin";
				}}
				isAdmin={false}
				onEmergencyClick={() => undefined}
			/>
		</main>
	);
}
