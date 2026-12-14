import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
	type AnnouncementStatus,
	type HomepageAnnouncementRecord,
	announcementService,
} from "@/services/announcements";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type StatusFilter =
	| "all"
	| "draft"
	| "published"
	| "scheduled"
	| "expired"
	| "archived"
	| "disabled";

const empty: Partial<HomepageAnnouncementRecord> = {
	title_en: "",
	title_bn: "",
	message_en: "",
	message_bn: "",
	announcement_type: "general",
	display_style: "bar",
	priority: 0,
	display_order: 0,
	is_enabled: true,
	is_published: false,
	status: "draft",
	start_at: null,
	expires_at: null,
	dismissal_mode: "every_visit",
	dismissal_duration: 24,
	button_text_en: "",
	button_text_bn: "",
	button_url: "",
	image_path: null,
};

function getStatus(record: HomepageAnnouncementRecord): StatusFilter {
	return record.effective_status ?? (
		record.status === "archived"
			? "archived"
			: record.is_published
				? "published"
				: "draft"
	);
}

function dateInputValue(value: string | null | undefined): string {
	return value ? value.replace(" ", "T").slice(0, 16) : "";
}

function dateInputToSql(value: string): string | null {
	return value ? `${value.replace("T", " ")}:00` : null;
}

function displayLabel(status: StatusFilter): string {
	return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AnnouncementManagementPage() {
	const [records, setRecords] = useState<HomepageAnnouncementRecord[]>([]);
	const [form, setForm] = useState<Partial<HomepageAnnouncementRecord>>(empty);
	const [previewRecord, setPreviewRecord] =
		useState<HomepageAnnouncementRecord | null>(null);
	const [previewLanguage, setPreviewLanguage] = useState<"en" | "bn">("en");
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
	const [formOpen, setFormOpen] = useState(false);
	const [saving, setSaving] = useState(false);

	const load = useCallback(async () => {
		try {
			const data = await announcementService.listAdmin();
			setRecords(data.announcements);
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not load announcements.",
			);
		}
	}, []);
	useEffect(() => {
		void load();
	}, [load]);

	const counts = useMemo(() => {
		const statuses = records.map(getStatus);
		return {
			total: records.length,
			published: statuses.filter((status) => status === "published").length,
			draft: statuses.filter((status) => status === "draft").length,
			scheduled: statuses.filter((status) => status === "scheduled").length,
			expired: statuses.filter((status) => status === "expired").length,
			archived: statuses.filter((status) => status === "archived").length,
			disabled: statuses.filter((status) => status === "disabled").length,
		};
	}, [records]);

	const filteredRecords = useMemo(() => {
		const query = search.trim().toLocaleLowerCase();
		return records.filter((record) => {
			const matchesStatus =
				statusFilter === "all" || getStatus(record) === statusFilter;
			const matchesSearch =
				!query ||
				record.title_en.toLocaleLowerCase().includes(query) ||
				(record.title_bn ?? "").toLocaleLowerCase().includes(query) ||
				record.message_en.toLocaleLowerCase().includes(query) ||
				(record.message_bn ?? "").toLocaleLowerCase().includes(query);
			return matchesStatus && matchesSearch;
		});
	}, [records, search, statusFilter]);

	const edit = (record: HomepageAnnouncementRecord) => {
		setForm({
			...record,
		});
		setFormOpen(true);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const save = async () => {
		setSaving(true);
		try {
			await announcementService.save({
				...form,
				status: form.status ?? "draft",
				is_published: form.status === "published",
			});
			toast.success("Announcement saved.");
			setForm({ ...empty });
			setFormOpen(false);
			await load();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not save announcement.",
			);
		} finally {
			setSaving(false);
		}
	};

	const remove = async (id: number) => {
		if (!window.confirm("Permanently delete this announcement?")) return;
		try {
			await announcementService.remove(id);
			toast.success("Announcement deleted.");
			await load();
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not delete announcement.",
			);
		}
	};

	const upload = async (file?: File) => {
		if (!file) return;
		try {
			const result = await announcementService.uploadImage(file);
			setForm((current) => ({ ...current, image_path: result.path }));
			toast.success("Image uploaded.");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not upload image.",
			);
		}
	};

	const preview = async (id: number) => {
		try {
			const result = await announcementService.preview(id);
			setPreviewRecord(result.announcement);
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Could not load preview.",
			);
		}
	};

	const setPublication = async (
		record: HomepageAnnouncementRecord,
		published: boolean,
	) => {
		try {
			await announcementService.publish(record.id, published);
			toast.success(
				published ? "Announcement published." : "Announcement unpublished.",
			);
			await load();
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not update publication status.",
			);
		}
	};

	const schedule = async (record: HomepageAnnouncementRecord) => {
		if (!record.start_at) {
			toast.error("Set a future start date and time before scheduling.");
			return;
		}
		try {
			await announcementService.schedule(record.id, record.start_at);
			toast.success("Announcement scheduled.");
			await load();
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not schedule announcement.",
			);
		}
	};

	const archive = async (id: number) => {
		if (
			!window.confirm(
				"Archive this announcement? It will no longer be shown publicly.",
			)
		)
			return;
		try {
			await announcementService.archive(id);
			toast.success("Announcement archived.");
			await load();
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not archive announcement.",
			);
		}
	};

	const restore = async (id: number) => {
		try {
			await announcementService.restore(id);
			toast.success("Announcement restored.");
			await load();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not restore announcement.");
		}
	};

	const toggleEnabled = async (record: HomepageAnnouncementRecord) => {
		try {
			const enabled = !(Boolean(record.is_enabled) || record.is_enabled === 1);
			await announcementService.toggle(record.id, enabled);
			toast.success(enabled ? "Announcement enabled." : "Announcement disabled.");
			await load();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not change enabled state.");
		}
	};

	const title =
		previewLanguage === "bn"
			? form.title_bn?.trim() || form.title_en
			: form.title_en?.trim() || form.title_bn;
	const message =
		previewLanguage === "bn"
			? form.message_bn?.trim() || form.message_en
			: form.message_en?.trim() || form.message_bn;

	return (
		<div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
			<header className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<p className="text-sm font-medium text-primary">Homepage</p>
					<h1 className="text-2xl font-bold">Announcement Bar</h1>
				</div>
				<Button
					onClick={() => {
						setForm({ ...empty });
						setFormOpen(true);
					}}
				>
					Create Announcement
				</Button>
			</header>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
				{[
					["Total", counts.total],
					["Published", counts.published],
					["Draft", counts.draft],
					["Scheduled", counts.scheduled],
					["Expired", counts.expired],
					["Archived", counts.archived],
					["Disabled", counts.disabled],
				].map(([label, count]) => (
					<Card key={label}>
						<CardContent className="p-4">
							<p className="text-sm text-muted-foreground">{label}</p>
							<p className="text-2xl font-semibold">{count}</p>
						</CardContent>
					</Card>
				))}
			</div>

			{formOpen && (
				<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
					<Card>
						<CardHeader>
							<CardTitle>
								{form.id ? "Edit announcement" : "Create announcement"}
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid gap-4 sm:grid-cols-2">
								<div>
									<Label htmlFor="announcement-title-en">Title (English)</Label>
									<Input
										id="announcement-title-en"
										value={form.title_en || ""}
										onChange={(event) =>
											setForm({ ...form, title_en: event.target.value })
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-title-bn">Title (Bangla)</Label>
									<Input
										id="announcement-title-bn"
										value={form.title_bn || ""}
										onChange={(event) =>
											setForm({ ...form, title_bn: event.target.value })
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-message-en">
										Message (English)
									</Label>
									<Textarea
										id="announcement-message-en"
										rows={4}
										value={form.message_en || ""}
										onChange={(event) =>
											setForm({ ...form, message_en: event.target.value })
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-message-bn">
										Message (Bangla)
									</Label>
									<Textarea
										id="announcement-message-bn"
										rows={4}
										value={form.message_bn || ""}
										onChange={(event) =>
											setForm({ ...form, message_bn: event.target.value })
										}
									/>
								</div>
							</div>
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								<div>
									<Label>Display style</Label>
									<Select
										value={form.display_style}
										onValueChange={(value) =>
											setForm({
												...form,
												display_style:
													value as HomepageAnnouncementRecord["display_style"],
											})
										}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="bar">Top banner</SelectItem>
											<SelectItem value="popup">Popup</SelectItem>
											<SelectItem value="both">Both</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div>
									<Label>Status</Label>
									<Select
										value={form.status ?? "draft"}
										onValueChange={(value) =>
											setForm({ ...form, status: value as AnnouncementStatus })
										}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="draft">Draft</SelectItem>
											<SelectItem value="published">Published</SelectItem>
											{form.status === "archived" && (
												<SelectItem value="archived">Archived</SelectItem>
											)}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Label>Dismissal rule</Label>
									<Select
										value={form.dismissal_mode}
										onValueChange={(value) =>
											setForm({
												...form,
												dismissal_mode:
													value as HomepageAnnouncementRecord["dismissal_mode"],
											})
										}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="session">
												Until browser session ends
											</SelectItem>
											<SelectItem value="after_duration">
												For a duration
											</SelectItem>
											<SelectItem value="until_expiration">
												Until announcement expires
											</SelectItem>
											<SelectItem value="until_dismissed">
												Persistent dismissal
											</SelectItem>
											<SelectItem value="every_visit">Every visit</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div>
									<Label htmlFor="announcement-priority">
										Display priority
									</Label>
									<Input
										id="announcement-priority"
										type="number"
										min="0"
										max="1000"
										value={form.priority || 0}
										onChange={(event) =>
											setForm({ ...form, priority: Number(event.target.value) })
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-order">Display order</Label>
									<Input
										id="announcement-order"
										type="number"
										min="0"
										value={form.display_order || 0}
										onChange={(event) =>
											setForm({
												...form,
												display_order: Number(event.target.value),
											})
										}
									/>
								</div>
								{form.dismissal_mode === "after_duration" && (
									<div>
										<Label htmlFor="announcement-duration">
											Dismissal duration (hours)
										</Label>
										<Input
											id="announcement-duration"
											type="number"
											min="1"
											max="8760"
											value={form.dismissal_duration || 24}
											onChange={(event) =>
												setForm({
													...form,
													dismissal_duration: Number(event.target.value),
												})
											}
										/>
									</div>
								)}
								<div>
									<Label htmlFor="announcement-start">
										Start date and time
									</Label>
									<p className="mb-1 text-xs text-muted-foreground">
										Bangladesh Standard Time (Asia/Dhaka, UTC+06:00)
									</p>
									<Input
										id="announcement-start"
										type="datetime-local"
										value={dateInputValue(form.start_at)}
										onChange={(event) =>
											setForm({
												...form,
												start_at: dateInputToSql(event.target.value),
											})
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-expiry">End date and time</Label>
									<p className="mb-1 text-xs text-muted-foreground">
										Bangladesh Standard Time (Asia/Dhaka, UTC+06:00)
									</p>
									<Input
										id="announcement-expiry"
										type="datetime-local"
										value={dateInputValue(form.expires_at)}
										onChange={(event) =>
											setForm({
												...form,
												expires_at: dateInputToSql(event.target.value),
											})
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-image">Optional image</Label>
									<Input
										id="announcement-image"
										type="file"
										accept="image/jpeg,image/png,image/webp"
										onChange={(event) => void upload(event.target.files?.[0])}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-button-en">
										Link button text (English)
									</Label>
									<Input
										id="announcement-button-en"
										value={form.button_text_en || ""}
										onChange={(event) =>
											setForm({ ...form, button_text_en: event.target.value })
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-button-bn">
										Link button text (Bangla)
									</Label>
									<Input
										id="announcement-button-bn"
										value={form.button_text_bn || ""}
										onChange={(event) =>
											setForm({ ...form, button_text_bn: event.target.value })
										}
									/>
								</div>
								<div>
									<Label htmlFor="announcement-url">
										Optional destination link
									</Label>
									<Input
										id="announcement-url"
										type="url"
										value={form.button_url || ""}
										onChange={(event) =>
											setForm({ ...form, button_url: event.target.value })
										}
									/>
								</div>
							</div>
							<div className="flex flex-wrap gap-2">
								<Button onClick={() => void save()} disabled={saving}>
									{saving ? "Saving…" : "Save announcement"}
								</Button>
								<Button variant="outline" onClick={() => setForm({ ...empty })}>
									Clear
								</Button>
								<Button variant="ghost" onClick={() => setFormOpen(false)}>
									Close
								</Button>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="flex-row items-center justify-between space-y-0">
							<CardTitle>Live preview</CardTitle>
							<div className="flex gap-1">
								<Button
									size="sm"
									variant={previewLanguage === "en" ? "default" : "outline"}
									onClick={() => setPreviewLanguage("en")}
								>
									EN
								</Button>
								<Button
									size="sm"
									variant={previewLanguage === "bn" ? "default" : "outline"}
									onClick={() => setPreviewLanguage("bn")}
								>
									বাংলা
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							{form.display_style !== "popup" && (
								<div className="mb-3 rounded bg-amber-600 p-3 text-xs text-white">
									<strong>{title || "Announcement title"}</strong>
									<div className="mt-1 whitespace-pre-wrap">
										{message || "Announcement message"}
									</div>
								</div>
							)}
							{form.display_style !== "bar" && (
								<div className="rounded-2xl border p-4">
									<h3 className="font-bold">{title || "Announcement title"}</h3>
									{form.image_path && (
										<img
											src={form.image_path}
											alt=""
											className="my-3 max-h-32 w-full object-cover"
										/>
									)}
									<div className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">
										{message || "Announcement message"}
									</div>
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			)}

			{previewRecord && (
				<Card>
					<CardHeader className="flex-row items-center justify-between">
						<CardTitle>
							Announcement preview: {previewRecord.title_en}
						</CardTitle>
						<Button variant="ghost" onClick={() => setPreviewRecord(null)}>
							Close preview
						</Button>
					</CardHeader>
					<CardContent>
						{previewRecord.image_path && (
							<img
								src={previewRecord.image_path}
								alt=""
								className="mb-3 max-h-48 rounded object-cover"
							/>
						)}
						<div className="font-semibold">{previewRecord.title_en}</div>
						<div className="mt-2 whitespace-pre-wrap">
							{previewRecord.message_en}
						</div>
						{previewRecord.button_url && (
							<a
								className="mt-3 inline-block underline"
								href={previewRecord.button_url}
							>
								{previewRecord.button_text_en || "Learn more"}
							</a>
						)}
					</CardContent>
				</Card>
			)}

			<Card>
				<CardHeader>
					<CardTitle>Announcements</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid gap-3 sm:grid-cols-2">
						<div>
							<Label htmlFor="announcement-search">Search</Label>
							<Input
								id="announcement-search"
								value={search}
								onChange={(event) => setSearch(event.target.value)}
								placeholder="Search title or message"
							/>
						</div>
						<div>
							<Label>Status filter</Label>
							<Select
								value={statusFilter}
								onValueChange={(value) =>
									setStatusFilter(value as StatusFilter)
								}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{(
										[
											"all",
											"published",
											"draft",
											"scheduled",
											"expired",
											"archived",
											"disabled",
										] as StatusFilter[]
									).map((status) => (
										<SelectItem key={status} value={status}>
											{status === "all" ? "All statuses" : displayLabel(status)}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
					<div className="space-y-2">
						{filteredRecords.map((record) => {
							const status = getStatus(record);
							return (
								<div
									key={record.id}
									className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
								>
									<div className="min-w-48 flex-1">
										<p className="font-medium">{record.title_en}</p>
										<p className="text-xs text-muted-foreground">
											Priority {record.priority} · {record.display_style} ·{" "}
											{displayLabel(status)}
										</p>
										<p className="text-xs text-muted-foreground">
											Start: {record.start_at || "Immediate"} · Expiry: {record.expires_at || "None"}
										</p>
										<p className="text-xs text-muted-foreground">
											{record.is_enabled ? "Enabled" : "Disabled"} · Revision {record.revision ?? 1}
										</p>
									</div>
									<Button
										size="sm"
										variant="outline"
										onClick={() => edit(record)}
									>
										Edit
									</Button>
									<Button
										size="sm"
										variant="outline"
										onClick={() => void preview(record.id)}
									>
										Preview
									</Button>
									{status !== "archived" && (
										<>
											{status === "published" || status === "scheduled" ? (
												<Button
													size="sm"
													variant="outline"
													onClick={() => void setPublication(record, false)}
												>
													Unpublish
												</Button>
											) : (
												<Button
													size="sm"
													variant="outline"
													onClick={() => void setPublication(record, true)}
												>
													Publish
												</Button>
											)}
											{record.start_at &&
												new Date(record.start_at.replace(" ", "T")).getTime() >
													Date.now() && (
													<Button
														size="sm"
														variant="outline"
														onClick={() => void schedule(record)}
													>
														Schedule
													</Button>
												)}
											<Button
												size="sm"
												variant="outline"
												onClick={() => void archive(record.id)}
											>
												Archive
											</Button>
										</>
									)}
									{status === "archived" && (
										<Button size="sm" variant="outline" onClick={() => void restore(record.id)}>
											Restore
										</Button>
									)}
									<Button
										size="sm"
										variant="outline"
										onClick={() => void toggleEnabled(record)}
										disabled={status === "archived"}
									>
										{record.is_enabled ? "Disable" : "Enable"}
									</Button>
									<Button
										size="sm"
										variant="destructive"
										onClick={() => void remove(record.id)}
									>
										Delete
									</Button>
								</div>
							);
						})}
						{filteredRecords.length === 0 && (
							<p className="text-sm text-muted-foreground">
								No announcements match this filter.
							</p>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
