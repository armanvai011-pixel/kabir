import { r as reactExports, j as jsxRuntimeExports, B as Button, O as Card, P as CardHeader, ak as CardTitle, Q as CardContent, L as Label, I as Input, ar as Switch, at as navigationService, u as ue } from "./index-CetHNE9Z.js";
function NavigationManagementPage() {
  const [sections, setSections] = reactExports.useState([]);
  const [items, setItems] = reactExports.useState([]);
  const [permissions, setPermissions] = reactExports.useState([]);
  const [routes, setRoutes] = reactExports.useState([]);
  const [icons, setIcons] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const load = async () => {
    setLoading(true);
    try {
      const data = await navigationService.adminList();
      setSections(data.sections);
      setItems(data.items);
      setPermissions(data.permissions);
      setRoutes(data.approved_routes);
      setIcons(data.approved_icons);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load navigation.");
    } finally {
      setLoading(false);
    }
  };
  reactExports.useEffect(() => {
    void load();
  }, []);
  const saveItem = async (item) => {
    try {
      await navigationService.update({
        id: item.id,
        label: item.label,
        icon_key: item.icon_key,
        section_id: item.section_id,
        sort_order: item.sort_order,
        required_permission: item.required_permission ?? "",
        is_active: Boolean(item.is_active)
      });
      ue.success("Navigation item updated.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not update item.");
    }
  };
  const setItemStatus = async (item, isActive) => {
    try {
      await navigationService.status(item.id, isActive);
      setItems(
        (current) => current.map((entry) => entry.id === item.id ? { ...entry, is_active: isActive ? 1 : 0 } : entry)
      );
      ue.success("Navigation status updated.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not update status.");
    }
  };
  const restoreDefaults = async () => {
    if (!window.confirm("Restore the approved default navigation? Custom menu items will be preserved.")) return;
    try {
      await navigationService.restoreDefaults();
      ue.success("Default navigation restored.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not restore defaults.");
    }
  };
  const updateItem = (id, patch) => {
    setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex flex-wrap items-end justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Central Administration" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Navigation Management" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void restoreDefaults(), disabled: loading, children: "Restore approved defaults" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Sections" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3", children: sections.map((section) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: section.section_label }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
          section.section_key,
          " · Order ",
          section.section_order
        ] })
      ] }, section.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Menu Items" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-3", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Loading navigation configuration…" }) : items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 rounded-lg border p-3 md:grid-cols-[minmax(180px,1fr)_160px_150px_150px_100px_80px] md:items-end", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Label" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: item.label, onChange: (event) => updateItem(item.id, { label: event.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
            item.menu_key,
            " · ",
            item.route_path
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Section" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("select", { className: "h-10 w-full rounded-md border px-2", value: item.section_id, onChange: (event) => updateItem(item.id, { section_id: Number(event.target.value) }), children: sections.map((section) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: section.id, children: section.section_label }, section.id)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Icon" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("select", { className: "h-10 w-full rounded-md border px-2", value: item.icon_key, onChange: (event) => updateItem(item.id, { icon_key: event.target.value }), children: icons.map((icon) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: icon, children: icon }, icon)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Permission" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-10 w-full rounded-md border px-2", value: item.required_permission ?? "", onChange: (event) => updateItem(item.id, { required_permission: event.target.value || null }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Public menu" }),
            permissions.map((permission) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: permission.key_name, children: permission.key_name }, permission.key_name))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Order" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", min: "0", value: item.sort_order, onChange: (event) => updateItem(item.id, { sort_order: Number(event.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Active" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(item.is_active), onCheckedChange: (checked) => void setItemStatus(item, checked) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void saveItem(item), children: "Save" })
        ] })
      ] }, item.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
      "Approved routes: ",
      routes.join(", ") || "None",
      "."
    ] })
  ] });
}
export {
  NavigationManagementPage as default
};
