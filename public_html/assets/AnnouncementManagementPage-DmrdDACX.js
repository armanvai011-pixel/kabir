import { r as reactExports, u as ue, j as jsxRuntimeExports, B as Button, O as Card, Q as CardContent, P as CardHeader, al as CardTitle, L as Label, I as Input, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./index-CSvNBA-O.js";
import { T as Textarea } from "./textarea-D_XGIIbs.js";
import { a as announcementService } from "./announcements-UmCuSFSg.js";
const empty = {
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
  image_path: null
};
function getStatus(record) {
  return record.effective_status ?? (record.status === "archived" ? "archived" : record.is_published ? "published" : "draft");
}
function dateInputValue(value) {
  return value ? value.replace(" ", "T").slice(0, 16) : "";
}
function dateInputToSql(value) {
  return value ? `${value.replace("T", " ")}:00` : null;
}
function displayLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
function AnnouncementManagementPage() {
  var _a, _b, _c, _d;
  const [records, setRecords] = reactExports.useState([]);
  const [form, setForm] = reactExports.useState(empty);
  const [previewRecord, setPreviewRecord] = reactExports.useState(null);
  const [previewLanguage, setPreviewLanguage] = reactExports.useState("en");
  const [search, setSearch] = reactExports.useState("");
  const [statusFilter, setStatusFilter] = reactExports.useState("all");
  const [formOpen, setFormOpen] = reactExports.useState(false);
  const [saving, setSaving] = reactExports.useState(false);
  const load = reactExports.useCallback(async () => {
    try {
      const data = await announcementService.listAdmin();
      setRecords(data.announcements);
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not load announcements."
      );
    }
  }, []);
  reactExports.useEffect(() => {
    void load();
  }, [load]);
  const counts = reactExports.useMemo(() => {
    const statuses = records.map(getStatus);
    return {
      total: records.length,
      published: statuses.filter((status) => status === "published").length,
      draft: statuses.filter((status) => status === "draft").length,
      scheduled: statuses.filter((status) => status === "scheduled").length,
      expired: statuses.filter((status) => status === "expired").length,
      archived: statuses.filter((status) => status === "archived").length,
      disabled: statuses.filter((status) => status === "disabled").length
    };
  }, [records]);
  const filteredRecords = reactExports.useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return records.filter((record) => {
      const matchesStatus = statusFilter === "all" || getStatus(record) === statusFilter;
      const matchesSearch = !query || record.title_en.toLocaleLowerCase().includes(query) || (record.title_bn ?? "").toLocaleLowerCase().includes(query) || record.message_en.toLocaleLowerCase().includes(query) || (record.message_bn ?? "").toLocaleLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [records, search, statusFilter]);
  const edit = (record) => {
    setForm({
      ...record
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
        is_published: form.status === "published"
      });
      ue.success("Announcement saved.");
      setForm({ ...empty });
      setFormOpen(false);
      await load();
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not save announcement."
      );
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id) => {
    if (!window.confirm("Permanently delete this announcement?")) return;
    try {
      await announcementService.remove(id);
      ue.success("Announcement deleted.");
      await load();
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not delete announcement."
      );
    }
  };
  const upload = async (file) => {
    if (!file) return;
    try {
      const result = await announcementService.uploadImage(file);
      setForm((current) => ({ ...current, image_path: result.path }));
      ue.success("Image uploaded.");
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not upload image."
      );
    }
  };
  const preview = async (id) => {
    try {
      const result = await announcementService.preview(id);
      setPreviewRecord(result.announcement);
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not load preview."
      );
    }
  };
  const setPublication = async (record, published) => {
    try {
      await announcementService.publish(record.id, published);
      ue.success(
        published ? "Announcement published." : "Announcement unpublished."
      );
      await load();
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not update publication status."
      );
    }
  };
  const schedule = async (record) => {
    if (!record.start_at) {
      ue.error("Set a future start date and time before scheduling.");
      return;
    }
    try {
      await announcementService.schedule(record.id, record.start_at);
      ue.success("Announcement scheduled.");
      await load();
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not schedule announcement."
      );
    }
  };
  const archive = async (id) => {
    if (!window.confirm(
      "Archive this announcement? It will no longer be shown publicly."
    ))
      return;
    try {
      await announcementService.archive(id);
      ue.success("Announcement archived.");
      await load();
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not archive announcement."
      );
    }
  };
  const restore = async (id) => {
    try {
      await announcementService.restore(id);
      ue.success("Announcement restored.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not restore announcement.");
    }
  };
  const toggleEnabled = async (record) => {
    try {
      const enabled = !(Boolean(record.is_enabled) || record.is_enabled === 1);
      await announcementService.toggle(record.id, enabled);
      ue.success(enabled ? "Announcement enabled." : "Announcement disabled.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not change enabled state.");
    }
  };
  const title = previewLanguage === "bn" ? ((_a = form.title_bn) == null ? void 0 : _a.trim()) || form.title_en : ((_b = form.title_en) == null ? void 0 : _b.trim()) || form.title_bn;
  const message = previewLanguage === "bn" ? ((_c = form.message_bn) == null ? void 0 : _c.trim()) || form.message_en : ((_d = form.message_en) == null ? void 0 : _d.trim()) || form.message_bn;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Homepage" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Announcement Bar" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          onClick: () => {
            setForm({ ...empty });
            setFormOpen(true);
          },
          children: "Create Announcement"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7", children: [
      ["Total", counts.total],
      ["Published", counts.published],
      ["Draft", counts.draft],
      ["Scheduled", counts.scheduled],
      ["Expired", counts.expired],
      ["Archived", counts.archived],
      ["Disabled", counts.disabled]
    ].map(([label, count]) => /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-semibold", children: count })
    ] }) }, label)) }),
    formOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: form.id ? "Edit announcement" : "Create announcement" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-title-en", children: "Title (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-title-en",
                  value: form.title_en || "",
                  onChange: (event) => setForm({ ...form, title_en: event.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-title-bn", children: "Title (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-title-bn",
                  value: form.title_bn || "",
                  onChange: (event) => setForm({ ...form, title_bn: event.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-message-en", children: "Message (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Textarea,
                {
                  id: "announcement-message-en",
                  rows: 4,
                  value: form.message_en || "",
                  onChange: (event) => setForm({ ...form, message_en: event.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-message-bn", children: "Message (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Textarea,
                {
                  id: "announcement-message-bn",
                  rows: 4,
                  value: form.message_bn || "",
                  onChange: (event) => setForm({ ...form, message_bn: event.target.value })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Display style" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Select,
                {
                  value: form.display_style,
                  onValueChange: (value) => setForm({
                    ...form,
                    display_style: value
                  }),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "bar", children: "Top banner" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "popup", children: "Popup" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "both", children: "Both" })
                    ] })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Status" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Select,
                {
                  value: form.status ?? "draft",
                  onValueChange: (value) => setForm({ ...form, status: value }),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "draft", children: "Draft" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "published", children: "Published" }),
                      form.status === "archived" && /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "archived", children: "Archived" })
                    ] })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Dismissal rule" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Select,
                {
                  value: form.dismissal_mode,
                  onValueChange: (value) => setForm({
                    ...form,
                    dismissal_mode: value
                  }),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "session", children: "Until browser session ends" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "after_duration", children: "For a duration" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "until_expiration", children: "Until announcement expires" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "until_dismissed", children: "Persistent dismissal" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "every_visit", children: "Every visit" })
                    ] })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-priority", children: "Display priority" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-priority",
                  type: "number",
                  min: "0",
                  max: "1000",
                  value: form.priority || 0,
                  onChange: (event) => setForm({ ...form, priority: Number(event.target.value) })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-order", children: "Display order" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-order",
                  type: "number",
                  min: "0",
                  value: form.display_order || 0,
                  onChange: (event) => setForm({
                    ...form,
                    display_order: Number(event.target.value)
                  })
                }
              )
            ] }),
            form.dismissal_mode === "after_duration" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-duration", children: "Dismissal duration (hours)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-duration",
                  type: "number",
                  min: "1",
                  max: "8760",
                  value: form.dismissal_duration || 24,
                  onChange: (event) => setForm({
                    ...form,
                    dismissal_duration: Number(event.target.value)
                  })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-start", children: "Start date and time" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1 text-xs text-muted-foreground", children: "Bangladesh Standard Time (Asia/Dhaka, UTC+06:00)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-start",
                  type: "datetime-local",
                  value: dateInputValue(form.start_at),
                  onChange: (event) => setForm({
                    ...form,
                    start_at: dateInputToSql(event.target.value)
                  })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-expiry", children: "End date and time" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1 text-xs text-muted-foreground", children: "Bangladesh Standard Time (Asia/Dhaka, UTC+06:00)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-expiry",
                  type: "datetime-local",
                  value: dateInputValue(form.expires_at),
                  onChange: (event) => setForm({
                    ...form,
                    expires_at: dateInputToSql(event.target.value)
                  })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-image", children: "Optional image" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-image",
                  type: "file",
                  accept: "image/jpeg,image/png,image/webp",
                  onChange: (event) => {
                    var _a2;
                    return void upload((_a2 = event.target.files) == null ? void 0 : _a2[0]);
                  }
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-button-en", children: "Link button text (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-button-en",
                  value: form.button_text_en || "",
                  onChange: (event) => setForm({ ...form, button_text_en: event.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-button-bn", children: "Link button text (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-button-bn",
                  value: form.button_text_bn || "",
                  onChange: (event) => setForm({ ...form, button_text_bn: event.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-url", children: "Optional destination link" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "announcement-url",
                  type: "url",
                  value: form.button_url || "",
                  onChange: (event) => setForm({ ...form, button_url: event.target.value })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => void save(), disabled: saving, children: saving ? "Saving…" : "Save announcement" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => setForm({ ...empty }), children: "Clear" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", onClick: () => setFormOpen(false), children: "Close" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "flex-row items-center justify-between space-y-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Live preview" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                size: "sm",
                variant: previewLanguage === "en" ? "default" : "outline",
                onClick: () => setPreviewLanguage("en"),
                children: "EN"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                size: "sm",
                variant: previewLanguage === "bn" ? "default" : "outline",
                onClick: () => setPreviewLanguage("bn"),
                children: "বাংলা"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
          form.display_style !== "popup" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 rounded bg-amber-600 p-3 text-xs text-white", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: title || "Announcement title" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1 whitespace-pre-wrap", children: message || "Announcement message" })
          ] }),
          form.display_style !== "bar" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold", children: title || "Announcement title" }),
            form.image_path && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "img",
              {
                src: form.image_path,
                alt: "",
                className: "my-3 max-h-32 w-full object-cover"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 whitespace-pre-wrap text-xs text-muted-foreground", children: message || "Announcement message" })
          ] })
        ] })
      ] })
    ] }),
    previewRecord && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "flex-row items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { children: [
          "Announcement preview: ",
          previewRecord.title_en
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", onClick: () => setPreviewRecord(null), children: "Close preview" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
        previewRecord.image_path && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: previewRecord.image_path,
            alt: "",
            className: "mb-3 max-h-48 rounded object-cover"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-semibold", children: previewRecord.title_en }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 whitespace-pre-wrap", children: previewRecord.message_en }),
        previewRecord.button_url && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "a",
          {
            className: "mt-3 inline-block underline",
            href: previewRecord.button_url,
            children: previewRecord.button_text_en || "Learn more"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Announcements" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "announcement-search", children: "Search" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "announcement-search",
                value: search,
                onChange: (event) => setSearch(event.target.value),
                placeholder: "Search title or message"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Status filter" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Select,
              {
                value: statusFilter,
                onValueChange: (value) => setStatusFilter(value),
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: [
                    "all",
                    "published",
                    "draft",
                    "scheduled",
                    "expired",
                    "archived",
                    "disabled"
                  ].map((status) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: status, children: status === "all" ? "All statuses" : displayLabel(status) }, status)) })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          filteredRecords.map((record) => {
            const status = getStatus(record);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex flex-wrap items-center gap-3 rounded-lg border p-3",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-48 flex-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: record.title_en }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                      "Priority ",
                      record.priority,
                      " · ",
                      record.display_style,
                      " ·",
                      " ",
                      displayLabel(status)
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                      "Start: ",
                      record.start_at || "Immediate",
                      " · Expiry: ",
                      record.expires_at || "None"
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                      record.is_enabled ? "Enabled" : "Disabled",
                      " · Revision ",
                      record.revision ?? 1
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      size: "sm",
                      variant: "outline",
                      onClick: () => edit(record),
                      children: "Edit"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      size: "sm",
                      variant: "outline",
                      onClick: () => void preview(record.id),
                      children: "Preview"
                    }
                  ),
                  status !== "archived" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    status === "published" || status === "scheduled" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Button,
                      {
                        size: "sm",
                        variant: "outline",
                        onClick: () => void setPublication(record, false),
                        children: "Unpublish"
                      }
                    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Button,
                      {
                        size: "sm",
                        variant: "outline",
                        onClick: () => void setPublication(record, true),
                        children: "Publish"
                      }
                    ),
                    record.start_at && new Date(record.start_at.replace(" ", "T")).getTime() > Date.now() && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Button,
                      {
                        size: "sm",
                        variant: "outline",
                        onClick: () => void schedule(record),
                        children: "Schedule"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Button,
                      {
                        size: "sm",
                        variant: "outline",
                        onClick: () => void archive(record.id),
                        children: "Archive"
                      }
                    )
                  ] }),
                  status === "archived" && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void restore(record.id), children: "Restore" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      size: "sm",
                      variant: "outline",
                      onClick: () => void toggleEnabled(record),
                      disabled: status === "archived",
                      children: record.is_enabled ? "Disable" : "Enable"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      size: "sm",
                      variant: "destructive",
                      onClick: () => void remove(record.id),
                      children: "Delete"
                    }
                  )
                ]
              },
              record.id
            );
          }),
          filteredRecords.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No announcements match this filter." })
        ] })
      ] })
    ] })
  ] });
}
export {
  AnnouncementManagementPage as default
};
