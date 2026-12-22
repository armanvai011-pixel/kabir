import { isSafeHeroDestination } from "@/services/heroSchema";
import type { HeroSection } from "@/services/landing";
import {
	CalendarDays,
	HeartPulse,
	Phone,
	Plus,
	ShieldCheck,
	Stethoscope,
} from "lucide-react";

interface Props {
	hero: HeroSection;
	preview?: boolean;
	onEmergency?: () => void;
	language?: "en" | "bn";
	className?: string;
}

export function runHeroDestination(
	destination: string | undefined,
	onEmergency?: () => void,
	preview = false,
): void {
	if (preview) return;
	const value = destination?.trim() ?? "";
	if (!value || value === "#emergency" || !isSafeHeroDestination(value)) {
		onEmergency?.();
		return;
	}
	if (value.startsWith("#")) {
		const element = document.querySelector(value);
		if (element) element.scrollIntoView({ behavior: "smooth" });
		else onEmergency?.();
		return;
	}
	if (value.startsWith("/") || value.startsWith("./") || value.startsWith("?")) {
		window.location.assign(value);
		return;
	}
	window.open(value, "_blank", "noopener,noreferrer");
}

function DoctorIllustration({ language }: { language: "en" | "bn" }) {
	return (
		<svg
			viewBox="0 0 540 470"
			role="img"
			aria-label={language === "bn" ? "চিকিৎসকের চিত্র" : "Doctor illustration"}
			className="h-full w-full"
		>
			<defs>
				<linearGradient id="hero-circle" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#dff7f5" />
					<stop offset="1" stopColor="#a8e2e2" />
				</linearGradient>
				<linearGradient id="hero-coat" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#edf7f8" />
				</linearGradient>
			</defs>
			<circle cx="282" cy="238" r="198" fill="url(#hero-circle)" />
			<circle cx="282" cy="238" r="176" fill="#bdebec" opacity=".56" />
			<path
				d="M441 185c45-23 73-2 75 33-35-13-63-2-84 33-15-24-12-48 9-66Z"
				fill="#55bbb2"
				opacity=".46"
			/>
			<path
				d="M455 242c40-20 67-4 70 25-30-10-54 0-72 28-13-20-12-39 2-53Z"
				fill="#219e97"
				opacity=".42"
			/>
			<path
				d="M465 286c33-11 53 2 53 25-24-7-43 2-57 21-9-17-7-33 4-46Z"
				fill="#7dcfc5"
				opacity=".6"
			/>
			<path
				d="M455 170c29 23 48 57 58 102"
				fill="none"
				stroke="#319d99"
				strokeWidth="5"
				strokeLinecap="round"
				opacity=".45"
			/>
			<path
				d="M101 297c-27-18-45-11-52 10 23-5 41 4 54 25 10-16 9-29-2-35Z"
				fill="#70c7bd"
				opacity=".45"
			/>

			<path
				d="M168 449c4-103 30-157 93-178h67c63 21 89 75 93 178Z"
				fill="url(#hero-coat)"
			/>
			<path d="M247 272l35 25 35-25 25 177H222Z" fill="#0d5f70" />
			<path d="M247 272l35 25-35 54-32-58Z" fill="#f8ffff" />
			<path d="M317 272l-35 25 35 54 32-58Z" fill="#f8ffff" />
			<path d="M266 300h32l13 29-29 42-29-42Z" fill="#165d73" />
			<path d="M282 314l16 18-16 39-16-39Z" fill="#0b4056" />

			<path d="M242 241v45c12 17 26 26 40 26s28-9 40-26v-45Z" fill="#eab184" />
			<path
				d="M207 159c4-71 42-105 79-105 51 0 79 40 78 105l-13 73c-7 51-36 75-69 75-34 0-63-24-70-75Z"
				fill="#f3c39d"
			/>
			<path
				d="M208 168c-9-61 15-111 78-123 51-10 95 28 94 92-28-5-55-26-72-49-20 28-54 50-100 60Z"
				fill="#12364d"
			/>
			<path d="M214 145c-10 8-16 21-14 38 2 20 12 33 25 35Z" fill="#edb98f" />
			<path d="M350 145c10 8 16 21 14 38-2 20-12 33-25 35Z" fill="#edb98f" />
			<path
				d="M239 186c12-7 25-7 37 0"
				fill="none"
				stroke="#9d6b55"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<path
				d="M290 186c12-7 25-7 37 0"
				fill="none"
				stroke="#9d6b55"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<path
				d="M278 206c2 15 3 24 10 28"
				fill="none"
				stroke="#d99470"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<path
				d="M258 246c17 12 33 12 49 0"
				fill="none"
				stroke="#b86f62"
				strokeWidth="4"
				strokeLinecap="round"
			/>

			<path
				d="M211 260c-36 9-52 34-50 84"
				fill="none"
				stroke="#12364d"
				strokeWidth="10"
				strokeLinecap="round"
			/>
			<path
				d="M353 260c36 9 52 34 50 84"
				fill="none"
				stroke="#12364d"
				strokeWidth="10"
				strokeLinecap="round"
			/>
			<circle
				cx="160"
				cy="351"
				r="20"
				fill="#eafafa"
				stroke="#12364d"
				strokeWidth="8"
			/>
			<circle
				cx="404"
				cy="351"
				r="20"
				fill="#eafafa"
				stroke="#12364d"
				strokeWidth="8"
			/>
			<path
				d="M160 371c1 41 21 61 52 61h18"
				fill="none"
				stroke="#12364d"
				strokeWidth="8"
				strokeLinecap="round"
			/>
			<path
				d="M404 371c-1 41-21 61-52 61h-18"
				fill="none"
				stroke="#12364d"
				strokeWidth="8"
				strokeLinecap="round"
			/>
			<circle cx="233" cy="431" r="9" fill="#12364d" />
			<circle cx="331" cy="431" r="9" fill="#12364d" />

			<path d="M113 447c23-28 49-46 81-54l10 56Z" fill="#dceff1" />
			<path d="M451 447c-23-28-49-46-81-54l-10 56Z" fill="#dceff1" />
		</svg>
	);
}

export default function HeroPresentation({
	hero,
	preview = false,
	onEmergency,
	language = "en",
	className = "",
}: Props) {
	if (!preview && hero.published === false) return null;

	const isBangla = language === "bn";
	const appointmentDestination =
		hero.cta1Destination && isSafeHeroDestination(hero.cta1Destination)
			? hero.cta1Destination
			: "#appointments";
	const emergencyDestination =
		hero.cta2Destination && isSafeHeroDestination(hero.cta2Destination)
			? hero.cta2Destination
			: "#emergency";
	const copy = {
		badge:
			(isBangla ? hero.introBadgeBn : hero.introBadgeEn) ||
			(isBangla
				? "সহানুভূতিশীল • পেশাদার • রোগীকেন্দ্রিক"
				: "COMPASSIONATE • PROFESSIONAL • PATIENT-FOCUSED"),
		heading:
			(isBangla ? hero.taglineBn : hero.taglineEn) ||
			(isBangla ? "ডা. আরমান কবির কেয়ার" : "Dr. Arman Kabir Care"),
		consultation:
			(isBangla ? hero.subheadingBn : hero.subheadingEn) ||
			(isBangla ? "চিকিৎসা পরামর্শ ও রোগীসেবা" : "Consultation and patient care"),
		motto:
			(isBangla ? hero.heroTaglineBn : hero.heroTaglineEn) ||
			(isBangla
				? "আপনার সুস্থতাই আমাদের অঙ্গীকার।"
				: "Your health is our commitment."),
		description:
			(isBangla ? hero.heroDescriptionBn : hero.heroDescriptionEn) ||
			(isBangla
				? "আধুনিক চিকিৎসা, যত্নশীল পরামর্শ এবং ব্যক্তিগত রোগীসেবা—একটি বিশ্বস্ত পরিবেশে।"
				: "Modern medical consultation, attentive care and personalized support in a trusted clinical environment."),
		appointment:
			(isBangla ? hero.cta1LabelBn : hero.cta1Label) ||
			(isBangla ? "অ্যাপয়েন্টমেন্ট নিন" : "Book Appointment"),
		emergency:
			(isBangla ? hero.cta2LabelBn : hero.cta2Label) ||
			(isBangla ? "জরুরি যোগাযোগ" : "Emergency Contact"),
		patientCare:
			(isBangla ? hero.patientCareTextBn : hero.patientCareTextEn) ||
			(isBangla
				? "রোগীর যত্নে বিশ্বস্ত ও সহানুভূতিশীল সেবা"
				: "Trusted and compassionate patient care"),
	};

	const services = [
		{
			icon: Stethoscope,
			label:
				(isBangla ? hero.service1LabelBn : hero.service1LabelEn) ||
				(isBangla ? "পেশাদার পরামর্শ" : "Professional consultation"),
		},
		{
			icon: HeartPulse,
			label:
				(isBangla ? hero.service2LabelBn : hero.service2LabelEn) ||
				(isBangla ? "রোগীকেন্দ্রিক পদ্ধতি" : "Patient-focused approach"),
		},
		{
			icon: CalendarDays,
			label:
				(isBangla ? hero.service3LabelBn : hero.service3LabelEn) ||
				(isBangla ? "সহজ অ্যাপয়েন্টমেন্ট" : "Easy appointments"),
		},
	];

	return (
		<section
			className={`relative isolate overflow-hidden bg-[radial-gradient(circle_at_82%_18%,rgba(153,246,228,.38),transparent_30%),linear-gradient(135deg,#ffffff_0%,#f0fdfa_48%,#ecfeff_100%)] ${className}`}
			data-ocid={preview ? "hero.preview" : "landing.hero.section"}
			data-no-translate="true"
			lang={language}
		>
			<div
				aria-hidden="true"
				className="absolute -left-32 top-10 h-80 w-80 rounded-full border border-teal-200/60 bg-teal-100/25"
			/>
			<div
				aria-hidden="true"
				className="absolute right-[-10rem] top-[-10rem] h-[34rem] w-[34rem] rounded-full border border-cyan-100/80 bg-cyan-100/25"
			/>
			<div
				aria-hidden="true"
				className="absolute inset-0 opacity-[0.2]"
				style={{
					backgroundImage:
						"radial-gradient(circle at 1px 1px, rgb(13 148 136 / 0.28) 1px, transparent 0)",
					backgroundSize: "28px 28px",
				}}
			/>

			<div className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pb-12 sm:pt-16 lg:px-8 lg:pb-14 lg:pt-24">
				<div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 xl:gap-16">
					<div className="relative z-10 mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
						<div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/90 px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-teal-700 shadow-[0_8px_30px_-18px_rgba(15,118,110,.55)] backdrop-blur-sm sm:text-xs">
							<ShieldCheck className="h-4 w-4" />
							{copy.badge}
						</div>
						<h1 className="font-display mt-7 text-[2.65rem] font-bold leading-[1.02] tracking-[-0.035em] text-slate-900 sm:text-6xl lg:text-[3.65rem] xl:text-[4.25rem]">
							{copy.heading}
						</h1>
						<div className="mx-auto mt-6 h-1 w-28 rounded-full bg-gradient-to-r from-teal-500 to-cyan-400 lg:mx-0" />
						<h2 className="mt-6 font-display text-xl font-semibold text-teal-700 sm:text-2xl lg:text-[1.65rem]">
							{copy.consultation}
						</h2>
						<p className="mt-3 text-base font-semibold text-slate-700 sm:text-lg">
							{copy.motto}
						</p>
						<p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base sm:leading-8 lg:mx-0">
							{copy.description}
						</p>
						<div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
							<a
								href={preview ? undefined : appointmentDestination}
								onClick={(event) => {
									if (preview) {
										event.preventDefault();
										return;
									}
									if (appointmentDestination.startsWith("#")) {
										event.preventDefault();
										document
											.querySelector(appointmentDestination)
											?.scrollIntoView({ behavior: "smooth" });
									}
								}}
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal-600 px-7 py-3 text-sm font-bold text-white shadow-[0_14px_35px_-14px_rgba(13,148,136,.9)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-[0_18px_40px_-16px_rgba(13,148,136,.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 sm:text-base"
								data-ocid="hero.book_appointment.primary_button"
							>
								<CalendarDays className="h-5 w-5" />
								{copy.appointment}
							</a>
							<button
								type="button"
								onClick={() => runHeroDestination(emergencyDestination, onEmergency, preview)}
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-red-300 bg-white/90 px-7 py-3 text-sm font-bold text-red-600 shadow-sm backdrop-blur-sm transition-[background-color,transform,border-color] hover:-translate-y-0.5 hover:border-red-400 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 sm:text-base"
								data-ocid="hero.emergency.button"
							>
								<Phone className="h-5 w-5" />
								{copy.emergency}
							</button>
						</div>
					</div>

					<div className="relative mx-auto h-[24rem] w-full max-w-[36rem] sm:h-[29rem] lg:h-[31rem]">
						<div
							aria-hidden="true"
							className="absolute inset-[8%] rounded-[2.5rem] border border-white/80 bg-white/25 shadow-[0_30px_80px_-45px_rgba(15,118,110,.7)] backdrop-blur-[2px]"
						/>
						<div className="absolute left-[8%] top-[12%] flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-lg">
							<Plus className="h-7 w-7" />
						</div>
						<div className="absolute right-[8%] top-[11%] h-6 w-6 rounded-full border-[7px] border-teal-300" />
						<div className="absolute bottom-[10%] left-[15%] h-10 w-10 rounded-full bg-sky-200/80" />
						<div className="absolute inset-x-[2%] bottom-0 top-[2%]">
							<DoctorIllustration language={language} />
						</div>
						<div className="absolute bottom-[2%] right-[2%] z-[4] flex max-w-[13rem] items-center gap-3 rounded-2xl border border-teal-100 bg-white/95 px-4 py-3 shadow-[0_18px_45px_-18px_rgba(15,55,72,.45)] backdrop-blur-sm sm:right-[5%] sm:max-w-[15rem]">
							<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
								<HeartPulse className="h-5 w-5" />
							</span>
							<span className="text-xs font-semibold leading-5 text-slate-700 sm:text-sm">
								{copy.patientCare}
							</span>
						</div>
					</div>
				</div>

				<div className="relative mt-8 grid overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/90 shadow-[0_22px_55px_-28px_rgba(15,55,72,.45)] backdrop-blur-sm sm:grid-cols-3 lg:mt-12">
					{services.map(({ icon: Icon, label }, index) => (
						<div
							key={label}
							data-testid="hero-service"
							className={`flex items-center justify-center gap-3 px-5 py-5 text-center transition-colors hover:bg-teal-50/70 sm:px-4 ${
								index > 0
									? "border-t border-slate-100 sm:border-l sm:border-t-0"
									: ""
							}`}
						>
							<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
								<Icon className="h-5 w-5" />
							</span>
							<span className="text-sm font-bold text-slate-800 sm:text-base">
								{label}
							</span>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
