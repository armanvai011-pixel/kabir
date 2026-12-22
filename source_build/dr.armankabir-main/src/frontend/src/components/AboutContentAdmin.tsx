import AboutPresentation from "@/components/AboutPresentation";
import { clinicGalleryService, type ClinicGalleryImage } from "@/services/clinicGallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/i18n/LanguageProvider";
import {
	type AboutContent,
	EMPTY_ABOUT_CONTENT,
	type PublicContentDocument,
	type PublicContentVersion,
	normalizeAboutContent,
	publicContentService,
} from "@/services/publicContent";
import { Eye, Loader2, Save, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function cloneAbout(content: AboutContent): AboutContent {
	return {
		...content,
		specialties: [...content.specialties],
		specialtiesBn: [...content.specialtiesBn],
		affiliations: [...content.affiliations],
		affiliationsBn: [...content.affiliationsBn],
	};
}

export default function AboutContentAdmin() {
	const { language } = useLanguage();
	const [draft, setDraft] = useState<AboutContent>(EMPTY_ABOUT_CONTENT);
	const [document, setDocument] =
		useState<PublicContentDocument<AboutContent> | null>(null);
	const [published, setPublished] =
		useState<PublicContentDocument<AboutContent> | null>(null);
	const [versions, setVersions] = useState<
		PublicContentVersion<AboutContent>[]
	>([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [publishing, setPublishing] = useState(false);
	const [preview, setPreview] = useState(false);
	const [selectedVersion, setSelectedVersion] =
		useState<PublicContentVersion<AboutContent> | null>(null);
	const [restoring, setRestoring] = useState(false);
	const [galleryImages,setGalleryImages]=useState<ClinicGalleryImage[]>([]);

	useEffect(() => {
		let active = true;
		const load = async () => {
			try {
				const [adminResult, publicResult, galleryResult] = await Promise.all([
					publicContentService.aboutAdmin(),
					publicContentService.loadAbout(),
					clinicGalleryService.listAdmin({page:1,limit:100,status:"published",sort:"custom"}),
				]);
				if (!active) return;
				setDocument(adminResult.draft);
				setPublished(adminResult.published);
				setVersions(adminResult.versions);
				setGalleryImages(galleryResult.images);
				setDraft(
					cloneAbout(
						normalizeAboutContent(
							adminResult.draft?.content ??
								adminResult.published?.content ??
								publicResult.about ??
								EMPTY_ABOUT_CONTENT,
						),
					),
				);
			} catch (error) {
				if (active) {
					toast.error(
						error instanceof Error
							? error.message
							: "Could not load About content.",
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
	}, []);

	const update = (patch: Partial<AboutContent>) =>
		setDraft((current) => ({ ...current, ...patch }));

	const saveDraft = async () => {
		if (saving || publishing) return;
		setSaving(true);
		try {
			const result = await publicContentService.saveAboutDraft(
				draft,
				document?.revision,
			);
			setDocument(result.draft);
			const normalized = normalizeAboutContent(result.draft.content);
			setDraft(cloneAbout(normalized));
			toast.success("About draft saved.");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not save About draft.",
			);
		} finally {
			setSaving(false);
		}
	};

	const restoreVersion = async (
		version: PublicContentVersion<AboutContent>,
	) => {
		if (restoring || saving || publishing) return;
		if (
			!window.confirm(
				`Restore About version ${version.version_number} into the draft? The published section will not change.`,
			)
		)
			return;
		setRestoring(true);
		try {
			const result = await publicContentService.restoreAboutVersion(
				version.id,
				document?.revision ?? 0,
			);
			setDocument(result.draft);
			setDraft(cloneAbout(normalizeAboutContent(result.draft.content)));
			setSelectedVersion(null);
			toast.success(`Version ${version.version_number} restored as a draft.`);
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not restore About version.",
			);
		} finally {
			setRestoring(false);
		}
	};

	const publish = async () => {
		if (saving || publishing) return;
		if (!document) {
			toast.error("Save the draft before publishing.");
			return;
		}
		setPublishing(true);
		try {
			const result = await publicContentService.publishAbout(document.revision);
			setPublished(result.published);
			setDocument(result.draft);
			setDraft(cloneAbout(normalizeAboutContent(result.draft.content)));
			const refreshed = await publicContentService.aboutAdmin();
			setPublished(refreshed.published);
			setVersions(refreshed.versions);
			toast.success("About content published.");
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not publish About content.",
			);
		} finally {
			setPublishing(false);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center gap-2 text-sm text-muted-foreground">
				<Loader2 className="size-4 animate-spin" /> Loading About editor…
			</div>
		);
	}

	return (
		<div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.8fr)]">
			<Card className="rounded-3xl">
				<CardHeader>
					<CardTitle>Homepage About content</CardTitle>
					<p className="text-sm text-muted-foreground">
						Drafts are private. Publishing updates only the homepage About
						section.
					</p>
				</CardHeader>
				<CardContent className="space-y-5">
					<div className="flex flex-wrap gap-2">
						<Button onClick={() => void saveDraft()} disabled={saving}>
							<Save className="mr-2 size-4" />{" "}
							{saving ? "Saving…" : "Save draft"}
						</Button>
						<Button
							variant="outline"
							onClick={() => setPreview((value) => !value)}
						>
							<Eye className="mr-2 size-4" />{" "}
							{preview ? "Hide preview" : "Preview draft"}
						</Button>
						<Button
							variant="secondary"
							onClick={() => void publish()}
							disabled={publishing}
						>
							<Send className="mr-2 size-4" />{" "}
							{publishing ? "Publishing…" : "Publish"}
						</Button>
						{published && (
							<Badge variant="outline">
								Published revision {published.revision}
							</Badge>
						)}
					</div>

					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							checked={draft.visible}
							onChange={(event) => update({ visible: event.target.checked })}
						/>
						Show About on the homepage
					</label>

					<div className="grid gap-4 sm:grid-cols-2">
						<div>
							<Label>Clinic name (English)</Label>
							<Input
								value={draft.clinicNameEn}
								onChange={(event) =>
									update({ clinicNameEn: event.target.value })
								}
							/>
						</div>
						<div>
							<Label>Clinic name (Bangla)</Label>
							<Input
								lang="bn"
								value={draft.clinicNameBn}
								onChange={(event) =>
									update({ clinicNameBn: event.target.value })
								}
							/>
						</div>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
						<TextareaField
							label="Description (English)"
							value={draft.descriptionEn}
							onChange={(value) => update({ descriptionEn: value })}
						/>
						<TextareaField
							label="Description (Bangla)"
							value={draft.descriptionBn}
							onChange={(value) => update({ descriptionBn: value })}
							lang="bn"
						/>
					</div>
					<div className="grid gap-4 sm:grid-cols-3">
						<div>
							<Label>Years experience</Label>
							<Input
								type="number"
								min={0}
								value={draft.yearsExperience}
								onChange={(event) =>
									update({ yearsExperience: Number(event.target.value) })
								}
							/>
						</div>
						<div>
							<Label>Patient count</Label>
							<Input
								value={draft.patientCount}
								onChange={(event) =>
									update({ patientCount: event.target.value })
								}
							/>
						</div>
						<div>
							<Label>Doctor count</Label>
							<Input
								type="number"
								min={0}
								value={draft.doctorCount}
								onChange={(event) =>
									update({ doctorCount: Number(event.target.value) })
								}
							/>
						</div>
					</div>
					<ListField
						label="Specialties (English)"
						values={draft.specialties}
						onChange={(values) => update({ specialties: values })}
					/>
					<ListField
						label="Specialties (Bangla)"
						values={draft.specialtiesBn}
						onChange={(values) => update({ specialtiesBn: values })}
						lang="bn"
					/>
					<ListField
						label="Affiliations (English)"
						values={draft.affiliations}
						onChange={(values) => update({ affiliations: values })}
					/>
					<ListField
						label="Affiliations (Bangla)"
						values={draft.affiliationsBn}
						onChange={(values) => update({ affiliationsBn: values })}
						lang="bn"
					/>
					<div className="space-y-3 rounded-lg border p-4">
						<label className="flex items-center gap-2 text-sm">
							<input
								type="checkbox"
								checked={draft.homepageGalleryVisible===true}
								onChange={(event)=>update({homepageGalleryVisible:event.target.checked})}
							/>
							Show selected clinic photographs in the About section
						</label>
						<Label>Published homepage photographs (maximum 6)</Label>
						<div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
							{galleryImages.map((image)=>{
								const id=Number(image.id);
								const selected=(draft.homepageGalleryImageIds??[]).includes(id);
								return (
									<button
										type="button"
										key={String(image.id)}
										aria-pressed={selected}
										onClick={()=>update({homepageGalleryImageIds:selected?(draft.homepageGalleryImageIds??[]).filter((item)=>item!==id):[...(draft.homepageGalleryImageIds??[]),id].slice(0,6)})}
										className={`overflow-hidden rounded-lg border ${selected?"ring-2 ring-teal-600":"opacity-70"}`}
									>
										<img src={image.thumbnail_url||image.image_url||""} alt={image.alt_text||image.caption||image.title} className="aspect-square w-full object-cover"/>
									</button>
								);
							})}
						</div>
						{galleryImages.length===0&&<p className="text-sm text-muted-foreground">No published clinic photographs are available.</p>}
					</div>
				</CardContent>
			</Card>

			<div className="space-y-6">
				{preview && (
					<Card className="rounded-3xl border-teal-200 bg-teal-50/60">
						<CardHeader>
							<CardTitle>Draft preview</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="-mx-4 overflow-hidden rounded-2xl">
								<AboutPresentation
									about={draft}
									language={language}
									preview
									galleryImages={galleryImages.filter((image)=>(draft.homepageGalleryImageIds??[]).includes(Number(image.id)))}
								/>
							</div>
						</CardContent>
					</Card>
				)}
				<Card className="rounded-3xl">
					<CardHeader>
						<CardTitle>Published versions</CardTitle>
					</CardHeader>
					<CardContent>
						{versions.length === 0 ? (
							<p className="text-sm text-muted-foreground">
								No published versions yet.
							</p>
						) : (
							<ul className="space-y-2 text-sm">
								{versions.map((version) => (
									<li
										key={version.id}
										className="space-y-2 rounded-xl border p-3"
									>
										<button
											type="button"
											className="w-full text-left"
											onClick={() => setSelectedVersion(version)}
										>
											<strong>Version {version.version_number}</strong>
											<span className="block text-muted-foreground">
												{new Date(version.published_at).toLocaleString()}
											</span>
										</button>
									</li>
								))}
							</ul>
						)}
						{selectedVersion && (
							<div className="mt-4 space-y-3">
								<p className="text-sm font-semibold">
									Version {selectedVersion.version_number} preview
								</p>
								<AboutPresentation
									about={normalizeAboutContent(selectedVersion.content)}
									language={language}
									preview
								/>
								<Button
									size="sm"
									onClick={() => void restoreVersion(selectedVersion)}
									disabled={restoring}
								>
									{restoring ? "Restoring…" : "Restore as draft"}
								</Button>
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

function TextareaField({
	label,
	value,
	onChange,
	lang,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	lang?: "bn";
}) {
	return (
		<div>
			<Label>{label}</Label>
			<Textarea
				rows={4}
				lang={lang}
				value={value}
				onChange={(event) => onChange(event.target.value)}
			/>
		</div>
	);
}

function ListField({
	label,
	values,
	onChange,
	lang,
}: {
	label: string;
	values: string[];
	onChange: (values: string[]) => void;
	lang?: "bn";
}) {
	const [entry, setEntry] = useState("");
	const add = () => {
		const cleaned = entry.trim();
		if (!cleaned) return;
		if (
			values.some(
				(value) =>
					value.trim().toLocaleLowerCase() === cleaned.toLocaleLowerCase(),
			)
		)
			return;
		onChange([...values, cleaned]);
		setEntry("");
	};
	return (
		<div className="space-y-2">
			<Label>{label}</Label>
			<div className="flex flex-wrap gap-2">
				{values.map((value, index) => (
					<button
						type="button"
						key={value}
						className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs"
						onClick={() =>
							onChange(values.filter((_, itemIndex) => itemIndex !== index))
						}
						title="Remove"
					>
						{value} ×
					</button>
				))}
			</div>
			<div className="flex gap-2">
				<Input
					lang={lang}
					value={entry}
					onChange={(event) => setEntry(event.target.value)}
					onKeyDown={(event) => event.key === "Enter" && add()}
				/>
				<Button type="button" variant="outline" onClick={add}>
					Add
				</Button>
			</div>
		</div>
	);
}
