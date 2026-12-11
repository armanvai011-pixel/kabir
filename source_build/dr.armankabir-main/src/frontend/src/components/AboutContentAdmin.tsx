import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	type AboutContent,
	EMPTY_ABOUT_CONTENT,
	type PublicContentDocument,
	type PublicContentVersion,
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

	useEffect(() => {
		let active = true;
		const load = async () => {
			try {
				const [adminResult, publicResult] = await Promise.all([
					publicContentService.aboutAdmin(),
					publicContentService.loadAbout(),
				]);
				if (!active) return;
				setDocument(adminResult.draft);
				setPublished(adminResult.published);
				setVersions(adminResult.versions);
				setDraft(
					cloneAbout(
						adminResult.draft?.content ??
							adminResult.published?.content ??
							publicResult.about ??
							EMPTY_ABOUT_CONTENT,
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
		setSaving(true);
		try {
			const result = await publicContentService.saveAboutDraft(
				draft,
				document?.revision,
			);
			setDocument(result.draft);
			toast.success("About draft saved.");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not save About draft.",
			);
		} finally {
			setSaving(false);
		}
	};

	const publish = async () => {
		if (!document) {
			toast.error("Save the draft before publishing.");
			return;
		}
		setPublishing(true);
		try {
			const result = await publicContentService.publishAbout(document.revision);
			setPublished(result.published);
			setDocument(result.draft);
			setVersions((current) => [
				{
					id: result.published.id,
					version_number: current[0]?.version_number + 1 || 1,
					content: result.published.content,
					published_by: null,
					published_at: result.published.published_at ?? "",
				},
				...current,
			]);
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
				</CardContent>
			</Card>

			<div className="space-y-6">
				{preview && (
					<Card className="rounded-3xl border-teal-200 bg-teal-50/60">
						<CardHeader>
							<CardTitle>Draft preview</CardTitle>
						</CardHeader>
						<CardContent>
							<h2 className="font-display text-2xl font-bold">
								{draft.clinicNameEn || draft.clinicNameBn}
							</h2>
							<p className="mt-3 text-sm leading-7 text-muted-foreground">
								{draft.descriptionEn || draft.descriptionBn}
							</p>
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
									<li key={version.id} className="rounded-xl border p-3">
										Version {version.version_number} ·{" "}
										{new Date(version.published_at).toLocaleString()}
									</li>
								))}
							</ul>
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
		if (!entry.trim()) return;
		onChange([...values, entry.trim()]);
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
