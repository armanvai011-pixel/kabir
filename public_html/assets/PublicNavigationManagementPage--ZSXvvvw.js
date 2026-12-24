import { r as reactExports, j as jsxRuntimeExports, B as Button, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, L as Label, I as Input, as as Switch, u as ue } from "./index-BYaEngZ7.js";
import { p as publicNavigationService } from "./publicNavigation-BljXop58.js";
function PublicNavigationManagementPage() {
  const [items, setItems] = reactExports.useState([]);
  const [settings, setSettings] = reactExports.useState({});
  const [versions, setVersions] = reactExports.useState([]);
  const [audit, setAudit] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [dragIndex, setDragIndex] = reactExports.useState(null);
  const [revision, setRevision] = reactExports.useState(0);
  const load = async () => {
    setLoading(true);
    try {
      const data = await publicNavigationService.adminList();
      setItems(data.items.map((item, index) => ({ ...item, temp_id: item.temp_id ?? `db-${item.id ?? index}` })));
      setSettings(data.settings);
      setRevision(data.draft_revision ?? 0);
      setVersions(data.versions);
      setAudit(data.audit);
    } catch (e) {
      ue.error(e instanceof Error ? e.message : "Could not load public navigation.");
    } finally {
      setLoading(false);
    }
  };
  reactExports.useEffect(() => {
    void load();
  }, []);
  const update = (identity, patch) => {
    setItems((current) => current.map((item) => item.temp_id === identity ? { ...item, ...patch } : item));
  };
  const add = () => {
    const tempId = `temp-${crypto.randomUUID()}`;
    setItems((current) => [...current, { temp_id: tempId, menu_key: `custom_${current.length + 1}`, label_en: "New menu", label_bn: "নতুন মেনু", destination_type: "section", destination_value: "top", display_order: current.length + 1, is_active: 1, show_desktop: 1, show_mobile: 1 }]);
  };
  const remove = async (item) => {
    if (!window.confirm("Delete this item from the draft?")) return;
    if (!item.id) {
      setItems((current) => current.filter((entry) => entry.temp_id !== item.temp_id));
      return;
    }
    try {
      await publicNavigationService.deleteItem(item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      ue.success("Item deleted.");
    } catch (e) {
      ue.error(e instanceof Error ? e.message : "Could not delete item.");
    }
  };
  const save = async () => {
    try {
      const result = await publicNavigationService.save({ items, settings, revision });
      setRevision(result.revision);
      await load();
      ue.success("Draft saved.");
    } catch (e) {
      ue.error(e instanceof Error ? e.message : "Could not save draft.");
    }
  };
  const preview = async () => {
    try {
      await publicNavigationService.save({ items, settings, revision });
      sessionStorage.setItem("publicNavigationDraftPreview", JSON.stringify({ items, settings }));
      window.open("/?nav_preview=1", "_blank", "noopener,noreferrer");
      await load();
    } catch (e) {
      ue.error(e instanceof Error ? e.message : "Could not preview draft.");
    }
  };
  const publish = async () => {
    if (!window.confirm("Publish this public navigation configuration?")) return;
    try {
      await publicNavigationService.publish();
      ue.success("Navigation published.");
      await load();
    } catch (e) {
      ue.error(e instanceof Error ? e.message : "Could not publish.");
    }
  };
  const rollback = async (versionId) => {
    if (!window.confirm("Restore this published version?")) return;
    try {
      await publicNavigationService.rollback(versionId);
      ue.success("Version restored.");
      await load();
    } catch (e) {
      ue.error(e instanceof Error ? e.message : "Could not restore version.");
    }
  };
  const setting = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
  const move = (index, direction) => {
    setItems((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((item, i) => ({ ...item, display_order: i + 1 }));
    });
  };
  const dropAt = (targetIndex) => {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setItems((current) => {
      const next = [...current];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next.map((item, index) => ({ ...item, display_order: index + 1 }));
    });
    setDragIndex(null);
  };
  if (loading) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 text-sm text-muted-foreground", children: "Loading public navigation…" });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex flex-wrap items-end justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Public Website" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Public Navigation Management" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void preview(), children: "Preview draft" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void save(), children: "Save draft" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => void publish(), children: "Publish" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Menu items" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
        items.map((item, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { draggable: true, onDragStart: () => setDragIndex(index), onDragOver: (event) => event.preventDefault(), onDrop: () => dropAt(index), className: "grid cursor-move gap-3 rounded-lg border p-3 lg:grid-cols-[90px_minmax(150px,1fr)_minmax(150px,1fr)_130px_180px_90px_90px_80px] lg:items-end", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Key" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: item.menu_key, onChange: (e) => update(item.temp_id ?? `db-${item.id}`, { menu_key: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "English" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: item.label_en, onChange: (e) => update(item.temp_id ?? `db-${item.id}`, { label_en: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Bangla" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: item.label_bn, onChange: (e) => update(item.temp_id ?? `db-${item.id}`, { label_bn: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Type" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-10 w-full rounded-md border px-2", value: item.destination_type, onChange: (e) => update(item.temp_id ?? `db-${item.id}`, { destination_type: e.target.value }), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "section", children: "Section" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "internal", children: "Internal route" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "external", children: "External URL" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Destination" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: item.destination_value, onChange: (e) => update(item.temp_id ?? `db-${item.id}`, { destination_value: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Active" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(Number(item.is_active)), onCheckedChange: (checked) => update(item.temp_id ?? `db-${item.id}`, { is_active: checked ? 1 : 0 }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Desktop" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(Number(item.show_desktop)), onCheckedChange: (checked) => update(item.temp_id ?? `db-${item.id}`, { show_desktop: checked ? 1 : 0 }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Mobile" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(Number(item.show_mobile)), onCheckedChange: (checked) => update(item.temp_id ?? `db-${item.id}`, { show_mobile: checked ? 1 : 0 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: index === 0, onClick: () => move(index, -1), children: "↑" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: index === items.length - 1, onClick: () => move(index, 1), children: "↓" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: () => void remove(item), children: "×" })
            ] })
          ] })
        ] }, item.temp_id ?? item.id ?? item.menu_key)),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: add, children: "Add menu item" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Right-side actions and emergency contacts" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "grid gap-4 md:grid-cols-2", children: [
        ["appointment", "Appointment", "appointment_enabled"],
        ["emergency", "Emergency", "emergency_enabled"],
        ["staff_login", "Staff Login", "staff_login_enabled"],
        ["admin_login", "Admin Login", "admin_login_enabled"]
      ].map(([prefix, title, key]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 rounded-lg border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: settings[key] === true || settings[key] === "1" || settings[key] === 1, onCheckedChange: (checked) => setting(key, checked) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: `${title} English`, value: String(settings[`${prefix}_label_en`] ?? ""), onChange: (e) => setting(`${prefix}_label_en`, e.target.value) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: `${title} Bangla`, value: String(settings[`${prefix}_label_bn`] ?? ""), onChange: (e) => setting(`${prefix}_label_bn`, e.target.value) }),
        prefix === "appointment" && /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Appointment URL", value: String(settings.appointment_url ?? ""), onChange: (e) => setting("appointment_url", e.target.value) }),
        prefix === "emergency" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Emergency phone (+880...)", value: String(settings.emergency_phone ?? ""), onChange: (e) => setting("emergency_phone", e.target.value) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Emergency WhatsApp (+880...)", value: String(settings.emergency_whatsapp ?? ""), onChange: (e) => setting("emergency_whatsapp", e.target.value) })
        ] }),
        (prefix === "staff_login" || prefix === "admin_login") && /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Login URL", value: String(settings[`${prefix}_url`] ?? ""), onChange: (e) => setting(`${prefix}_url`, e.target.value) })
      ] }, prefix)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Published versions" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-2", children: versions.map((version) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between rounded border p-3 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Version ",
          version.version_number,
          " · ",
          version.status,
          " · ",
          version.published_at ?? version.created_at
        ] }),
        version.status === "archived" && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void rollback(version.id), children: "Restore" })
      ] }, version.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Audit history" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "max-h-64 overflow-auto text-xs", children: JSON.stringify(audit, null, 2) }) })
    ] })
  ] });
}
export {
  PublicNavigationManagementPage as default
};
