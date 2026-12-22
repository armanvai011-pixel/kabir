import { Button } from "@/components/ui/button";
import type { AboutContent } from "@/services/publicContent";
import { Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ClinicGalleryImage } from "@/services/clinicGallery";
import { useEffect, useState } from "react";

export interface AboutPresentationProps {
	about: AboutContent;
	language?: "en" | "bn";
	isAdmin?: boolean;
	preview?: boolean;
	galleryImages?: ClinicGalleryImage[];
}

function textValue(primary: string, fallback: string): string {
	return primary.trim() || fallback.trim();
}

export default function AboutPresentation({
	about,
	language = "en",
	isAdmin = false,
	preview = false,
	galleryImages = [],
}: AboutPresentationProps) {
	const [lightboxIndex,setLightboxIndex]=useState<number|null>(null);
	useEffect(()=>{
		if(lightboxIndex===null)return;
		const onKey=(event:KeyboardEvent)=>{
			if(event.key==="ArrowLeft") setLightboxIndex((current)=>current===null?null:(current-1+galleryImages.length)%galleryImages.length);
			if(event.key==="ArrowRight") setLightboxIndex((current)=>current===null?null:(current+1)%galleryImages.length);
			if(event.key==="Escape") setLightboxIndex(null);
		};
		window.addEventListener("keydown",onKey);
		return()=>window.removeEventListener("keydown",onKey);
	},[lightboxIndex,galleryImages.length]);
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
		<>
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
				{galleryImages.length > 0 && (
					<div className="mt-6">
						<h3 className="mb-3 text-center font-display text-xl font-bold text-slate-900">
							{isBangla ? "ক্লিনিকের অভ্যন্তর" : "Inside Our Clinic"}
						</h3>
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
							{galleryImages.slice(0,6).map((image,index)=>(
								<button
									type="button"
									key={String(image.id)}
									className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm"
									onClick={()=>preview?undefined:setLightboxIndex(index)}
									aria-label={`View ${isBangla?(image.caption_bn||image.caption||image.title):(image.caption||image.caption_bn||image.title)}`}
								>
									<img
										src={image.thumbnail_url||image.image_url||""}
										alt={isBangla?(image.alt_text||image.caption_bn||image.caption):(image.alt_text||image.caption||image.caption_bn)}
										className="aspect-[4/3] w-full object-cover"
										loading="lazy"
										onError={(event)=>{event.currentTarget.style.display="none";}}
									/>
								</button>
							))}
						</div>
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
		<Dialog open={lightboxIndex!==null} onOpenChange={(open)=>{if(!open)setLightboxIndex(null);}}>
			<DialogContent className="max-w-5xl">
				{lightboxIndex!==null && galleryImages[lightboxIndex] && (
					<>
						<DialogHeader>
							<DialogTitle>{isBangla?(galleryImages[lightboxIndex].caption_bn||galleryImages[lightboxIndex].title):(galleryImages[lightboxIndex].caption||galleryImages[lightboxIndex].title||"Clinic photo")}</DialogTitle>
						</DialogHeader>
						<div className="relative flex items-center justify-center">
							<img src={galleryImages[lightboxIndex].image_url||galleryImages[lightboxIndex].thumbnail_url||""} alt={galleryImages[lightboxIndex].alt_text||""} className="max-h-[65dvh] w-full object-contain" />
							{galleryImages.length>1&&<>
								<button type="button" aria-label="Previous image" onClick={()=>setLightboxIndex((lightboxIndex-1+galleryImages.length)%galleryImages.length)} className="absolute left-2 rounded-full bg-white/90 p-2"><ChevronLeft/></button>
								<button type="button" aria-label="Next image" onClick={()=>setLightboxIndex((lightboxIndex+1)%galleryImages.length)} className="absolute right-2 rounded-full bg-white/90 p-2"><ChevronRight/></button>
							</>}
						</div>
						{(isBangla?galleryImages[lightboxIndex].caption_bn||galleryImages[lightboxIndex].caption:galleryImages[lightboxIndex].caption||galleryImages[lightboxIndex].caption_bn)&&<p className="text-sm text-muted-foreground">{isBangla?(galleryImages[lightboxIndex].caption_bn||galleryImages[lightboxIndex].caption):(galleryImages[lightboxIndex].caption||galleryImages[lightboxIndex].caption_bn)}</p>}
					</>
				)}
			</DialogContent>
		</Dialog>
		</>
	);
}
