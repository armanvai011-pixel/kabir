import { Button } from "@/components/ui/button";
import type { AboutContent } from "@/services/publicContent";
import { Pencil } from "lucide-react";

export interface AboutPresentationProps {
	about: AboutContent;
	language?: "en" | "bn";
	isAdmin?: boolean;
	preview?: boolean;
}

function textValue(primary: string, fallback: string): string {
	return primary.trim() || fallback.trim();
}

export default function AboutPresentation({
	about,
	language = "en",
	isAdmin = false,
	preview = false,
}: AboutPresentationProps) {
	const isBangla = language === "bn";
	const clinicName = textValue(
		isBangla ? about.clinicNameBn : about.clinicNameEn,
		isBangla ? about.clinicNameEn : about.clinicNameBn,
	);
	const description = textValue(
		isBangla ? about.descriptionBn : about.descriptionEn,
		isBangla ? about.descriptionEn : about.descriptionBn,
	);
	const specialties = isBangla
		? about.specialtiesBn?.length
			? about.specialtiesBn
			: about.specialties
		: about.specialties.length
			? about.specialties
			: (about.specialtiesBn ?? []);
	const affiliations = isBangla
		? about.affiliationsBn?.length
			? about.affiliationsBn
			: about.affiliations
		: about.affiliations.length
			? about.affiliations
			: (about.affiliationsBn ?? []);

	const stats = [
		...(about.patientCount.trim()
			? [
					{
						value: about.patientCount,
						label: "Patients Treated",
						labelBn: "রোগীকে সেবা",
						icon: "👥",
					},
				]
			: []),
		...(about.yearsExperience > 0
			? [
					{
						value: `${about.yearsExperience}+`,
						label: "Years Experience",
						labelBn: "বছরের অভিজ্ঞতা",
						icon: "⭐",
					},
				]
			: []),
		...(about.doctorCount > 0
			? [
					{
						value: `${about.doctorCount}`,
						label: "Expert Consultants",
						labelBn: "বিশেষজ্ঞ চিকিৎসক",
						icon: "🩺",
					},
				]
			: []),
		{
			value: isBangla ? "ইংরেজি ও বাংলা" : "English & Bangla",
			label: "Languages",
			labelBn: "ভাষা",
			icon: "🌐",
		},
	];

	if (!about.visible && !preview) return null;

	return (
		<section
			className="relative border-y border-blue-100 bg-blue-50 px-4 py-14 sm:px-6"
			data-ocid={
				preview
					? "landing.trust_signals.preview"
					: "landing.trust_signals.section"
			}
		>
			{isAdmin && !preview && (
				<button
					type="button"
					onClick={() => {
						document
							.querySelector<HTMLButtonElement>(
								'[data-ocid="admin_panel.open_modal_button"]',
							)
							?.click();
					}}
					className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg bg-amber-500/90 px-3 py-1.5 text-xs font-semibold text-white shadow transition-all hover:bg-amber-500"
					data-ocid="trust_signals.edit_button"
				>
					<Pencil className="h-3.5 w-3.5" /> Edit
				</button>
			)}
			<div className="mx-auto max-w-6xl">
				{clinicName && (
					<h2
						className="mb-6 text-center font-display text-2xl font-bold text-foreground sm:text-3xl"
						lang={isBangla ? "bn" : "en"}
					>
						{clinicName}
					</h2>
				)}
				{stats.length > 0 && (
					<div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
						{stats.map((stat) => (
							<div
								key={`${stat.icon}-${stat.label}`}
								className="rounded-2xl border border-blue-100 bg-white p-5 text-center shadow-sm"
							>
								<div className="mb-1 text-3xl">{stat.icon}</div>
								<div className="text-2xl font-bold text-blue-700">
									{stat.value}
								</div>
								<div
									className="mt-0.5 text-sm text-muted-foreground"
									lang={isBangla ? "bn" : "en"}
								>
									{isBangla ? stat.labelBn : stat.label}
								</div>
							</div>
						))}
					</div>
				)}
				{description && (
					<p
						className="mx-auto mb-4 max-w-2xl text-center text-sm text-muted-foreground"
						lang={isBangla ? "bn" : "en"}
					>
						{description}
					</p>
				)}
				{affiliations.length > 0 && (
					<div className="mb-4 flex flex-wrap justify-center gap-2">
						{affiliations.map((affiliation) => (
							<span
								key={`affiliation-${affiliation}`}
								className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 shadow-sm"
								lang={isBangla ? "bn" : "en"}
							>
								🏥 {affiliation}
							</span>
						))}
					</div>
				)}
				{specialties.length > 0 && (
					<div className="flex flex-wrap justify-center gap-2">
						{specialties.map((specialty) => (
							<span
								key={`specialty-${specialty}`}
								className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
								lang={isBangla ? "bn" : "en"}
							>
								{specialty}
							</span>
						))}
					</div>
				)}
				{!preview && (
					<div className="mt-6 text-center">
						<Button asChild variant="outline" className="rounded-full">
							<a href="/clinic">About our clinic</a>
						</Button>
					</div>
				)}
			</div>
		</section>
	);
}
