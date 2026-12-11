import { r as reactExports, j as jsxRuntimeExports, B as Button, u as ue, O as Card, P as CardHeader, ak as CardTitle, Q as CardContent, L as Label, I as Input, ar as Switch, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./index-BoQgSw6v.js";
import { T as Textarea } from "./textarea-BmwdXQtO.js";
import { f as footerService } from "./footer-40CGZYpg.js";
const emptySocial = { id: "", platform: "facebook", label: "", url: "", display_order: 0, is_enabled: true };
const emptyQuick = { id: "", label_en: "", label_bn: "", url: "", target: "_self", display_order: 0, is_enabled: true };
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function FooterManagementPage() {
  const [config, setConfig] = reactExports.useState({ clinic_name_en: "Dr. Arman Kabir Care", theme: "slate", copyright_year_mode: "automatic" });
  const [social, setSocial] = reactExports.useState([]);
  const [quick, setQuick] = reactExports.useState([]);
  const [hours, setHours] = reactExports.useState(days.map((day_name, display_order) => ({ day_name, opens_at: "09:00", closes_at: "20:00", is_closed: day_name === "Friday", display_order })));
  const [socialForm, setSocialForm] = reactExports.useState(emptySocial);
  const [quickForm, setQuickForm] = reactExports.useState(emptyQuick);
  const [saving, setSaving] = reactExports.useState(false);
  const [previewMobile, setPreviewMobile] = reactExports.useState(false);
  const load = async () => {
    try {
      const data = await footerService.getAdmin();
      if (data.config) setConfig(data.config);
      setSocial(data.social_links);
      setQuick(data.quick_links);
      if (data.opening_hours.length) setHours(data.opening_hours);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load footer.");
    }
  };
  reactExports.useEffect(() => {
    void load();
  }, []);
  const save = async (publish = false) => {
    setSaving(true);
    try {
      await footerService.save({ ...config, publish });
      await footerService.saveOpeningHours(hours);
      ue.success(publish ? "Footer published successfully." : "Footer saved successfully.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Failed to save footer.");
    } finally {
      setSaving(false);
    }
  };
  const saveSocial = async () => {
    var _a, _b;
    if (!((_a = socialForm.label) == null ? void 0 : _a.trim()) || !((_b = socialForm.url) == null ? void 0 : _b.trim())) return ue.error("Social label and URL are required.");
    await footerService.saveSocial({ ...socialForm, stable_id: socialForm.id || crypto.randomUUID() });
    setSocialForm(emptySocial);
    await load();
  };
  const saveQuick = async () => {
    var _a, _b;
    if (!((_a = quickForm.label_en) == null ? void 0 : _a.trim()) || !((_b = quickForm.url) == null ? void 0 : _b.trim())) return ue.error("English label and URL are required.");
    await footerService.saveQuick({ ...quickForm, stable_id: quickForm.id || crypto.randomUUID() });
    setQuickForm(emptyQuick);
    await load();
  };
  const bool = (key) => config[key] === void 0 || config[key] === true || config[key] === 1;
  const setBool = (key, value) => setConfig({ ...config, [key]: value });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Website" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Footer Management" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: saving, onClick: () => footerService.reset().then(load).then(() => ue.success("Footer reset.")), children: "Reset" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: saving, onClick: () => void save(false), children: saving ? "Saving..." : "Save Changes" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: saving, onClick: () => void save(true), children: saving ? "Publishing..." : "Publish Changes" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Clinic Information" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinic name (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.clinic_name_en || "", onChange: (e) => setConfig({ ...config, clinic_name_en: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinic name (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.clinic_name_bn || "", onChange: (e) => setConfig({ ...config, clinic_name_bn: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Description (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { value: config.description_en || "", onChange: (e) => setConfig({ ...config, description_en: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Description (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { value: config.description_bn || "", onChange: (e) => setConfig({ ...config, description_bn: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Organization website" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.organization_url || "", onChange: (e) => setConfig({ ...config, organization_url: e.target.value }) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Contact Information" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Address (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.address_en || "", onChange: (e) => setConfig({ ...config, address_en: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Address (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.address_bn || "", onChange: (e) => setConfig({ ...config, address_bn: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Phone" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.phone || "", onChange: (e) => setConfig({ ...config, phone: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "WhatsApp" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.whatsapp || "", onChange: (e) => setConfig({ ...config, whatsapp: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Email" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "email", value: config.email || "", onChange: (e) => setConfig({ ...config, email: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Directions URL" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.directions_url || "", onChange: (e) => setConfig({ ...config, directions_url: e.target.value }) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Opening Hours" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: bool("opening_hours_enabled"), onCheckedChange: (v) => setBool("opening_hours_enabled", v) }),
              " Enable section"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Summary (English)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.opening_hours_en || "", onChange: (e) => setConfig({ ...config, opening_hours_en: e.target.value }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Summary (Bangla)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.opening_hours_bn || "", onChange: (e) => setConfig({ ...config, opening_hours_bn: e.target.value }) })
              ] })
            ] }),
            hours.map((hour, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[100px_1fr_1fr_70px] items-end gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: hour.day_name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "time", value: (hour.opens_at || "").slice(0, 5), disabled: Boolean(hour.is_closed), onChange: (e) => setHours((rows) => rows.map((r, i) => i === index ? { ...r, opens_at: e.target.value } : r)) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "time", value: (hour.closes_at || "").slice(0, 5), disabled: Boolean(hour.is_closed), onChange: (e) => setHours((rows) => rows.map((r, i) => i === index ? { ...r, closes_at: e.target.value } : r)) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-1 text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(hour.is_closed), onCheckedChange: (v) => setHours((rows) => rows.map((r, i) => i === index ? { ...r, is_closed: v } : r)) }),
                "Closed"
              ] })
            ] }, hour.day_name))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Social Media Links" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
            social.map((link) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded border p-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "flex-1 text-left", onClick: () => setSocialForm({ ...link, stable_id: link.id }), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: link.label }),
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: link.url })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: async () => {
                await footerService.deleteSocial(link.id);
                await load();
              }, children: "Delete" })
            ] }, link.id)),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: socialForm.platform, onValueChange: (v) => setSocialForm({ ...socialForm, platform: v }), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: ["facebook", "youtube", "instagram", "linkedin", "x", "tiktok", "whatsapp", "custom"].map((v) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: v, children: v }, v)) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Display name", value: socialForm.label || "", onChange: (e) => setSocialForm({ ...socialForm, label: e.target.value }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "https://...", value: socialForm.url || "", onChange: (e) => setSocialForm({ ...socialForm, url: e.target.value }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", placeholder: "Order", value: socialForm.display_order || 0, onChange: (e) => setSocialForm({ ...socialForm, display_order: Number(e.target.value) }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveSocial, children: socialForm.id ? "Update social link" : "Add social link" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Quick Links" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
            quick.map((link) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded border p-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "flex-1 text-left", onClick: () => setQuickForm({ ...link, stable_id: link.id }), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: link.label_en }),
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: link.url })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: async () => {
                await footerService.deleteQuick(link.id);
                await load();
              }, children: "Delete" })
            ] }, link.id)),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Label (English)", value: quickForm.label_en || "", onChange: (e) => setQuickForm({ ...quickForm, label_en: e.target.value }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Label (Bangla)", value: quickForm.label_bn || "", onChange: (e) => setQuickForm({ ...quickForm, label_bn: e.target.value }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "/route or #section", value: quickForm.url || "", onChange: (e) => setQuickForm({ ...quickForm, url: e.target.value }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: quickForm.target, onValueChange: (v) => setQuickForm({ ...quickForm, target: v }), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_self", children: "Same tab" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_blank", children: "New tab" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", placeholder: "Order", value: quickForm.display_order || 0, onChange: (e) => setQuickForm({ ...quickForm, display_order: Number(e.target.value) }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveQuick, children: quickForm.id ? "Update quick link" : "Add quick link" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Copyright and Privacy" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Copyright (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.copyright_text_en || "", onChange: (e) => setConfig({ ...config, copyright_text_en: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Copyright (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.copyright_text_bn || "", onChange: (e) => setConfig({ ...config, copyright_text_bn: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Year mode" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: config.copyright_year_mode, onValueChange: (v) => setConfig({ ...config, copyright_year_mode: v }), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "automatic", children: "Automatic" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "manual", children: "Manual" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Manual year" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.copyright_year_manual || "", disabled: config.copyright_year_mode === "automatic", onChange: (e) => setConfig({ ...config, copyright_year_manual: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Privacy title (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.privacy_title_en || "", onChange: (e) => setConfig({ ...config, privacy_title_en: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Privacy title (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: config.privacy_title_bn || "", onChange: (e) => setConfig({ ...config, privacy_title_bn: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Privacy content (English)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 5, value: config.privacy_content_en || "", onChange: (e) => setConfig({ ...config, privacy_content_en: e.target.value }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Privacy content (Bangla)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 5, value: config.privacy_content_bn || "", onChange: (e) => setConfig({ ...config, privacy_content_bn: e.target.value }) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Footer Appearance and Visibility" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-3 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Theme" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: config.theme, onValueChange: (v) => setConfig({ ...config, theme: v }), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "slate", children: "Slate" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "blue", children: "Blue" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "navy", children: "Navy" })
                ] })
              ] })
            ] }),
            [["show_clinic", "Clinic information"], ["show_contact", "Contact details"], ["show_opening_hours", "Opening hours"], ["show_social", "Social links"], ["show_quick_links", "Quick links"], ["show_copyright", "Copyright"], ["show_privacy", "Privacy link"], ["privacy_visible", "Privacy policy"]].map(([key, label]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: bool(key), onCheckedChange: (v) => setBool(key, v) }),
              label
            ] }, key))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "h-fit lg:sticky lg:top-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "flex-row items-center justify-between space-y-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Footer Preview" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => setPreviewMobile((v) => !v), children: previewMobile ? "Desktop" : "Mobile" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: previewMobile ? "mx-auto max-w-[280px]" : "w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${config.theme === "blue" ? "bg-blue-950" : config.theme === "navy" ? "bg-slate-950" : "bg-slate-800"} rounded p-5 text-white`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold", children: config.clinic_name_en }),
          config.address_en && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-xs text-slate-300", children: config.address_en }),
          config.opening_hours_en && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-xs text-slate-300", children: config.opening_hours_en }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-4 border-t border-slate-600 pt-3 text-xs text-slate-400", children: [
            "© ",
            config.copyright_year_mode === "manual" ? config.copyright_year_manual || "" : (/* @__PURE__ */ new Date()).getFullYear(),
            " ",
            config.copyright_text_en
          ] })
        ] }) }) })
      ] })
    ] })
  ] });
}
export {
  FooterManagementPage as default
};
