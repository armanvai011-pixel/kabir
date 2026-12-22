import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ClinicPage from "@/pages/ClinicPage";
import type { ClinicGalleryImage } from "@/services/clinicGallery";
import {
	type ClinicPageContent,
	type ClinicPageSection,
	EMPTY_CLINIC_PAGE,
	normalizeClinicPage,
	type PublicContentDocument,
	type PublicContentVersion,
	publicContentService,
} from "@/services/publicContent";
import { ArrowDown, ArrowUp, Eye, Loader2, Save, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const sectionLabels: Record<ClinicPageSection["type"], string> = {
	introduction: "Clinic introduction",
	story: "Our story",
	mission_vision_values: "Mission, vision and values",
	services: "Medical services",
	facilities: "Facilities and environment",
	patient_care: "Patient care approach",
	expectations: "What patients can expect",
	team: "Medical team",
	location_contact: "Location and contact",
};

function clonePage(page: ClinicPageContent): ClinicPageContent {
	return {
		...page,
		sections: page.sections.map((section) => ({
			...section,
			galleryImageIds: [...section.galleryImageIds],
			items: section.items.map((item, index) => ({
				...item,
				id: item.id ?? `restored-${section.type}-${index}`,
			})),
		})),
	};
}

export default function ClinicPageAdmin() {
	const [draft, setDraft] = useState<ClinicPageContent>(
		clonePage(EMPTY_CLINIC_PAGE),
	);
	const [document, setDocument] =
		useState<PublicContentDocument<ClinicPageContent> | null>(null);
	const [published, setPublished] =
		useState<PublicContentDocument<ClinicPageContent> | null>(null);
	const [versions, setVersions] = useState<
		PublicContentVersion<ClinicPageContent>[]
	>([]);
	const [galleryImages, setGalleryImages] = useState<ClinicGalleryImage[]>([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [publishing, setPublishing] = useState(false);
	const [preview, setPreview] = useState(false);
	const [previewTarget, setPreviewTarget] = useState<"homepage"|"full">("full");
	const [previewLanguage, setPreviewLanguage] = useState<"en"|"bn">("en");
	const [previewMobile, setPreviewMobile] = useState(false);
	const [selectedVersion, setSelectedVersion] = useState<PublicContentVersion<ClinicPageContent> | null>(null);
	const [restoring, setRestoring] = useState(false);

	useEffect(() => {
		let active = true;
		const load = async () => {
			try {
				const [adminResult, galleryResult] = await Promise.all([
					publicContentService.clinicAdmin(),
					publicContentService.publishedGalleryImages(),
				]);
				if (!active) return;
				setDocument(adminResult.draft);
				setPublished(adminResult.published);
				setVersions(adminResult.versions);
				setGalleryImages(galleryResult.images);
				setDraft(
					clonePage(
						normalizeClinicPage(
							adminResult.draft?.content ??
								adminResult.published?.content ??
								EMPTY_CLINIC_PAGE,
						),
					),
				);
			} catch (error) {
				if (active) {
					toast.error(
						error instanceof Error
							? error.message
							: "Could not load clinic page.",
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

	const previewImages = useMemo(() => {
		const ids = new Set(
			draft.sections.flatMap((section) => section.galleryImageIds),
		);
		return galleryImages.filter((image) => ids.has(Number(image.id)));
	}, [draft.sections, galleryImages]);

	const updatePage = (patch: Partial<ClinicPageContent>) =>
		setDraft((current) => ({ ...current, ...patch }));

	const updateSection = (index: number, patch: Partial<ClinicPageSection>) =>
		setDraft((current) => ({
			...current,
			sections: current.sections.map((section, sectionIndex) =>
				sectionIndex === index ? { ...section, ...patch } : section,
			),
		}));

	const moveSection = (index: number, direction: -1 | 1) => {
		const target = index + direction;
		if (target < 0 || target >= draft.sections.length) return;
		setDraft((current) => {
			const sections = [...current.sections];
			[sections[index], sections[target]] = [sections[target], sections[index]];
			return { ...current, sections };
		});
	};

	const saveDraft = async () => {
		if (saving || publishing) return;
		setSaving(true);
		try {
			const result = await publicContentService.saveClinicDraft(
				draft,
				document?.revision,
			);
			setDocument(result.draft);
			setDraft(clonePage(normalizeClinicPage(result.draft.content)));
			toast.success("Clinic page draft saved.");
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not save clinic page draft.",
			);
		} finally {
			setSaving(false);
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
			const result = await publicContentService.publishClinic(
				document.revision,
			);
			setPublished(result.published);
			setDocument(result.draft);
			setDraft(clonePage(normalizeClinicPage(result.draft.content)));
			const refreshed = await publicContentService.clinicAdmin();
			setPublished(refreshed.published);
			setVersions(refreshed.versions);
			toast.success("Clinic page published.");
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not publish the clinic page.",
			);
		} finally {
			setPublishing(false);
		}
	};

	const restoreVersion = async (version: PublicContentVersion<ClinicPageContent>) => {
		if (restoring || saving || publishing) return;
		if (!window.confirm(`Restore clinic version ${version.version_number} into the draft? The published page will not change.`)) return;
		setRestoring(true);
		try {
			const result = await publicContentService.restoreClinicVersion(version.id, document?.revision ?? 0);
			setDocument(result.draft);
			setDraft(clonePage(normalizeClinicPage(result.draft.content)));
			setSelectedVersion(null);
			toast.success(`Clinic version ${version.version_number} restored as a draft.`);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not restore clinic version.");
		} finally {
			setRestoring(false);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center gap-2 text-sm text-muted-foreground">
				<Loader2 className="size-4 animate-spin" /> Loading clinic page editor…
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center gap-2">
				<Button onClick={() => void saveDraft()} disabled={saving}>
					<Save className="mr-2 size-4" /> {saving ? "Saving…" : "Save draft"}
				</Button>
				<Button variant="outline" onClick={() => setPreview((value) => !value)}>
					<Eye className="mr-2 size-4" />{" "}
					{preview ? "Hide preview" : "Preview complete page"}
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

			<div className="grid gap-6 xl:grid-cols-[minmax(320px,.72fr)_minmax(0,1.28fr)]">
				<div className="space-y-5">
					<Card className="rounded-3xl">
						<CardHeader>
							<CardTitle>Page settings</CardTitle>
							<p className="text-sm text-muted-foreground">
								Publishing this page does not publish About changes.
							</p>
						</CardHeader>
						<CardContent className="space-y-4">
							<label className="flex items-center gap-2 text-sm">
								<input
									type="checkbox"
									checked={draft.visible}
									onChange={(event) =>
										updatePage({ visible: event.target.checked })
									}
								/>
								Publish this page when it is published
							</label>
							<label className="flex items-center gap-2 text-sm">
								<input
									type="checkbox"
									checked={draft.homepageVisible === true}
									onChange={(event) => updatePage({ homepageVisible: event.target.checked })}
								/>
								Show homepage clinic preview
							</label>
							<div className="grid gap-3 sm:grid-cols-2">
								<div><Label>Homepage heading (English)</Label><Input value={draft.homepageHeadingEn ?? ""} onChange={(event)=>updatePage({homepageHeadingEn:event.target.value})}/></div>
								<div><Label>Homepage heading (Bangla)</Label><Input lang="bn" value={draft.homepageHeadingBn ?? ""} onChange={(event)=>updatePage({homepageHeadingBn:event.target.value})}/></div>
							</div>
							<div className="grid gap-3 sm:grid-cols-2">
								<div><Label>Homepage description (English)</Label><Textarea rows={3} value={draft.homepageDescriptionEn ?? ""} onChange={(event)=>updatePage({homepageDescriptionEn:event.target.value})}/></div>
								<div><Label>Homepage description (Bangla)</Label><Textarea rows={3} lang="bn" value={draft.homepageDescriptionBn ?? ""} onChange={(event)=>updatePage({homepageDescriptionBn:event.target.value})}/></div>
							</div>
							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<Label>Page title (English)</Label>
									<Input
										value={draft.pageTitleEn}
										onChange={(event) =>
											updatePage({ pageTitleEn: event.target.value })
										}
									/>
								</div>
								<div>
									<Label>Page title (Bangla)</Label>
									<Input
										lang="bn"
										value={draft.pageTitleBn}
										onChange={(event) =>
											updatePage({ pageTitleBn: event.target.value })
										}
									/>
								</div>
							</div>
							<div className="space-y-2">
								<Label>Homepage preview sections</Label>
								<div className="flex flex-wrap gap-2">
									{(["facilities","services","patient_care","introduction"] as const).map((type) => {
										const checked=(draft.homepageSectionTypes ?? []).includes(type);
										return (
											<label key={type} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs">
												<input type="checkbox" checked={checked} onChange={(event)=>{
													const current=draft.homepageSectionTypes ?? [];
													updatePage({homepageSectionTypes:event.target.checked ? [...current,type] : current.filter((item)=>item!==type)});
												}} />
												{sectionLabels[type]}
											</label>
										);
									})}
								</div>
							</div>
							<div className="space-y-2">
								<Label>Homepage published photographs (maximum 6)</Label>
								<div className="grid grid-cols-3 gap-2">
									{galleryImages.slice(0,24).map((image)=> {
										const id=Number(image.id);
										const checked=(draft.homepageGalleryImageIds ?? []).includes(id);
										return (
											<button type="button" key={image.id} aria-pressed={checked} onClick={()=>{
												const current=draft.homepageGalleryImageIds ?? [];
												updatePage({homepageGalleryImageIds:checked ? current.filter((item)=>item!==id) : [...current,id].slice(0,6)});
											}} className={`overflow-hidden rounded-lg border ${checked?"ring-2 ring-teal-600":"opacity-70"}`}>
												<img src={image.thumbnail_url||image.image_url||""} alt={image.alt_text||image.caption||image.title} className="aspect-square w-full object-cover"/>
											</button>
										);
									})}
								</div>
							</div>
							<div className="grid gap-3 sm:grid-cols-2">
								<div>
									<Label>Introduction (English)</Label>
									<Textarea
										rows={4}
										value={draft.introEn}
										onChange={(event) =>
											updatePage({ introEn: event.target.value })
										}
									/>
								</div>
								<div>
									<Label>Introduction (Bangla)</Label>
									<Textarea
										rows={4}
										lang="bn"
										value={draft.introBn}
										onChange={(event) =>
											updatePage({ introBn: event.target.value })
										}
									/>
								</div>
							</div>
						</CardContent>
					</Card>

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
										<li key={version.id} className="space-y-2 rounded-xl border p-3">
											<button type="button" className="w-full text-left" onClick={()=>setSelectedVersion(version)}>
												<strong>Version {version.version_number}</strong>
												<span className="block text-muted-foreground">{new Date(version.published_at).toLocaleString()}</span>
											</button>
										</li>
									))}
								</ul>
							)}
							{selectedVersion && (
								<div className="mt-4 space-y-3">
									<p className="text-sm font-semibold">Version {selectedVersion.version_number} preview</p>
									<ClinicPage
										previewContent={normalizeClinicPage(selectedVersion.content)}
										previewImages={galleryImages.filter((image)=>
											normalizeClinicPage(selectedVersion.content).sections
												.some((section)=>section.galleryImageIds.includes(Number(image.id))),
										)}
									/>
									<Button size="sm" disabled={restoring} onClick={()=>void restoreVersion(selectedVersion)}>{restoring?"Restoring…":"Restore as draft"}</Button>
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				<div className="space-y-4">
					{draft.sections.map((section, index) => (
						<SectionEditor
							key={section.type}
							section={section}
							index={index}
							count={draft.sections.length}
							galleryImages={galleryImages}
							onChange={(patch) => updateSection(index, patch)}
							onMove={moveSection}
						/>
					))}
				</div>
			</div>

			{preview && (
				<section className="overflow-hidden rounded-3xl border shadow-lg">
					<div className="border-b bg-muted/40 px-4 py-3 text-sm font-medium">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span>{previewTarget==="homepage"?"Homepage preview":"Complete page preview"} · Draft (not published)</span>
							<div className="flex gap-2">
								<Button size="sm" variant={previewTarget==="homepage"?"default":"outline"} onClick={()=>setPreviewTarget("homepage")}>Homepage</Button>
								<Button size="sm" variant={previewTarget==="full"?"default":"outline"} onClick={()=>setPreviewTarget("full")}>Full page</Button>
								<Button size="sm" variant={previewLanguage==="en"?"default":"outline"} onClick={()=>setPreviewLanguage("en")}>English</Button>
								<Button size="sm" variant={previewLanguage==="bn"?"default":"outline"} onClick={()=>setPreviewLanguage("bn")}>Bangla</Button>
								<Button size="sm" variant={previewMobile?"default":"outline"} onClick={()=>setPreviewMobile((value)=>!value)}>{previewMobile?"Mobile":"Desktop"}</Button>
							</div>
						</div>
					</div>
					<div className={previewMobile?"mx-auto max-w-[390px] overflow-hidden":"overflow-hidden"}>
						{previewTarget==="full" ? (
							<div className="max-h-[75vh] overflow-auto">
								<ClinicPage previewContent={draft} previewImages={previewImages} />
							</div>
						) : (
							<div className="border-y border-teal-100 bg-white px-4 py-8 sm:px-6">
								<div className="mx-auto max-w-6xl rounded-3xl bg-gradient-to-r from-sky-50 to-teal-50 p-6">
									<p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">Inside Our Clinic · Draft</p>
									<h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
										{previewLanguage==="bn" ? draft.homepageHeadingBn||draft.homepageHeadingEn||draft.pageTitleBn||draft.pageTitleEn : draft.homepageHeadingEn||draft.homepageHeadingBn||draft.pageTitleEn||draft.pageTitleBn}
									</h2>
									<p className="mt-3 text-sm leading-7 text-slate-600">
										{previewLanguage==="bn" ? draft.homepageDescriptionBn||draft.homepageDescriptionEn||draft.introBn||draft.introEn : draft.homepageDescriptionEn||draft.homepageDescriptionBn||draft.introEn||draft.introBn}
									</p>
									<div className="mt-4 grid gap-2 sm:grid-cols-3">
										{draft.sections.filter((section)=>section.visible && (draft.homepageSectionTypes??[]).includes(section.type)).slice(0,3).map((section)=>(
											<div key={section.type} className="rounded-2xl border border-sky-100 bg-white p-3 text-sm">
												<strong>{previewLanguage==="bn"?section.headingBn||section.headingEn:section.headingEn||section.headingBn}</strong>
												<p className="mt-1 text-xs text-slate-500">{previewLanguage==="bn"?section.descriptionBn||section.descriptionEn:section.descriptionEn||section.descriptionBn}</p>
											</div>
										))}
									</div>
								</div>
							</div>
						)}
					</div>
				</section>
			)}
		</div>
	);
}

function SectionEditor({
	section,
	index,
	count,
	galleryImages,
	onChange,
	onMove,
}: {
	section: ClinicPageSection;
	index: number;
	count: number;
	galleryImages: ClinicGalleryImage[];
	onChange: (patch: Partial<ClinicPageSection>) => void;
	onMove: (index: number, direction: -1 | 1) => void;
}) {
	const toggleImage = (imageId: number) => {
		const selected = section.galleryImageIds.includes(imageId);
		onChange({
			galleryImageIds: selected
				? section.galleryImageIds.filter((id) => id !== imageId)
				: [...section.galleryImageIds, imageId],
		});
	};
	const addItem = () =>
		onChange({
			items: [
				...section.items,
				{
					id: crypto.randomUUID(),
					headingEn: "",
					headingBn: "",
					descriptionEn: "",
					descriptionBn: "",
				},
			],
		});

	return (
		<Card className="rounded-3xl">
			<CardHeader className="gap-3">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<CardTitle>{sectionLabels[section.type]}</CardTitle>
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							disabled={index === 0}
							onClick={() => onMove(index, -1)}
							aria-label="Move section up"
						>
							<ArrowUp className="size-4" />
						</Button>
						<Button
							size="sm"
							variant="outline"
							disabled={index === count - 1}
							onClick={() => onMove(index, 1)}
							aria-label="Move section down"
						>
							<ArrowDown className="size-4" />
						</Button>
						<label className="flex items-center gap-2 text-xs">
							<input
								type="checkbox"
								checked={section.visible}
								onChange={(event) =>
									onChange({ visible: event.target.checked })
								}
							/>
							Visible
						</label>
					</div>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="grid gap-3 sm:grid-cols-2">
					<div>
						<Label>Heading (English)</Label>
						<Input
							value={section.headingEn}
							onChange={(event) => onChange({ headingEn: event.target.value })}
						/>
					</div>
					<div>
						<Label>Heading (Bangla)</Label>
						<Input
							lang="bn"
							value={section.headingBn}
							onChange={(event) => onChange({ headingBn: event.target.value })}
						/>
					</div>
				</div>
				<div className="grid gap-3 sm:grid-cols-2">
					<div>
						<Label>Description (English)</Label>
						<Textarea
							rows={4}
							value={section.descriptionEn}
							onChange={(event) =>
								onChange({ descriptionEn: event.target.value })
							}
						/>
					</div>
					<div>
						<Label>Description (Bangla)</Label>
						<Textarea
							rows={4}
							lang="bn"
							value={section.descriptionBn}
							onChange={(event) =>
								onChange({ descriptionBn: event.target.value })
							}
						/>
					</div>
				</div>

				{section.items.map((item, itemIndex) => (
					<div key={item.id} className="rounded-2xl border bg-muted/20 p-4">
						<div className="mb-3 flex items-center justify-between">
							<p className="text-sm font-medium">Item {itemIndex + 1}</p>
							<Button
								size="sm"
								variant="ghost"
								onClick={() =>
									onChange({
										items: section.items.filter(
											(_, index) => index !== itemIndex,
										),
									})
								}
							>
								Remove
							</Button>
						</div>
						<div className="grid gap-3 sm:grid-cols-2">
							<Input
								placeholder="Heading (English)"
								value={item.headingEn}
								onChange={(event) =>
									onChange({
										items: section.items.map((entry, index) =>
											index === itemIndex
												? { ...entry, headingEn: event.target.value }
												: entry,
										),
									})
								}
							/>
							<Input
								lang="bn"
								placeholder="Heading (Bangla)"
								value={item.headingBn}
								onChange={(event) =>
									onChange({
										items: section.items.map((entry, index) =>
											index === itemIndex
												? { ...entry, headingBn: event.target.value }
												: entry,
										),
									})
								}
							/>
							<Textarea
								rows={3}
								placeholder="Description (English)"
								value={item.descriptionEn}
								onChange={(event) =>
									onChange({
										items: section.items.map((entry, index) =>
											index === itemIndex
												? { ...entry, descriptionEn: event.target.value }
												: entry,
										),
									})
								}
							/>
							<Textarea
								rows={3}
								lang="bn"
								placeholder="Description (Bangla)"
								value={item.descriptionBn}
								onChange={(event) =>
									onChange({
										items: section.items.map((entry, index) =>
											index === itemIndex
												? { ...entry, descriptionBn: event.target.value }
												: entry,
										),
									})
								}
							/>
						</div>
					</div>
				))}
				<Button type="button" variant="outline" onClick={addItem}>
					Add item
				</Button>

				{galleryImages.length > 0 && (
					<div className="space-y-2">
						<Label>Published gallery photographs</Label>
						<div className="grid gap-3 sm:grid-cols-2">
							{galleryImages.map((image) => {
								const imageId = Number(image.id);
								const selected = section.galleryImageIds.includes(imageId);
								return (
									<label
										key={image.id}
										className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2 ${selected ? "border-teal-500 bg-teal-50" : ""}`}
									>
										<input
											type="checkbox"
											checked={selected}
											onChange={() => toggleImage(imageId)}
										/>
										<img
											src={image.thumbnail_url ?? image.image_url ?? ""}
											alt=""
											className="size-14 rounded-lg object-cover"
										/>
										<span className="min-w-0 text-xs">
											<span className="block truncate font-medium">
												{image.title || image.caption}
											</span>
											<span className="block truncate text-muted-foreground">
												{image.alt_text}
											</span>
										</span>
									</label>
								);
							})}
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
