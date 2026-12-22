import { p as post, g as get, r as reactExports, j as jsxRuntimeExports, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, L as Label, I as Input, B as Button, u as ue } from "./index-DAh7DK5s.js";
const adminManagementService = {
  list: (page = 1, search = "") => get(
    "/admin/users/list.php",
    { page, limit: 24, search }
  ),
  create: (data) => post("/admin/users/create.php", data),
  status: (id, action, reason = "") => post("/admin/users/status.php", { id, action, reason }),
  roles: () => get("/admin/roles/list.php"),
  migrate: () => post("/admin/migrate.php", {}),
  audit: (page = 1) => get(
    "/admin/audit/list.php",
    { page, limit: 24 }
  ),
  revokeSessions: (id) => post("/admin/users/revoke_sessions.php", { id })
};
function AdminManagementPage() {
  const [admins, setAdmins] = reactExports.useState([]);
  const [roles, setRoles] = reactExports.useState([]);
  const [search, setSearch] = reactExports.useState("");
  const [form, setForm] = reactExports.useState({ username: "", display_name: "", password: "", role_slug: "content_admin" });
  const [saving, setSaving] = reactExports.useState(false);
  const load = async () => {
    try {
      setAdmins((await adminManagementService.list(1, search)).items);
      const data = await adminManagementService.roles();
      setRoles(data.roles);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load administrators.");
    }
  };
  reactExports.useEffect(() => {
    void load();
  }, []);
  const create = async () => {
    if (form.username.length < 3 || form.password.length === 0) {
      ue.error("Enter a username and a non-empty password.");
      return;
    }
    setSaving(true);
    try {
      await adminManagementService.create(form);
      ue.success("Administrator created.");
      setForm({ username: "", display_name: "", password: "", role_slug: "content_admin" });
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not create administrator.");
    } finally {
      setSaving(false);
    }
  };
  const status = async (account, action) => {
    if (action === "deactivate" && !window.confirm(`Deactivate ${account.username}? Active sessions will be revoked.`)) return;
    try {
      await adminManagementService.status(account.id, action);
      ue.success("Administrator status updated.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not update administrator.");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Super Admin" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Administration and Roles" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Create Administrator" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Username" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: form.username, onChange: (e) => setForm({ ...form, username: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Display name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: form.display_name, onChange: (e) => setForm({ ...form, display_name: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Password" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "password", value: form.password, onChange: (e) => setForm({ ...form, password: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Initial role" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-10 w-full rounded-md border px-3", value: form.role_slug, onChange: (e) => setForm({ ...form, role_slug: e.target.value }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "content_admin", children: "Content Admin" }),
            roles.filter((r) => r.slug !== "super_admin").map((r) => !r.is_system || r.slug === "system_admin" ? /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: r.slug, children: r.name }, r.slug) : null)
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-2 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: saving, onClick: () => void create(), children: saving ? "Creating…" : "Create Administrator" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Administrators" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { "aria-label": "Search administrators", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search username or name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void load(), children: "Search" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: admins.map((account) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: account.display_name || account.username }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              "@",
              account.username,
              " · ",
              account.is_active ? "Active" : "Inactive",
              " · Last login: ",
              account.last_login_at || "Never"
            ] })
          ] }),
          "    ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => {
              if (window.confirm(`Revoke all sessions for ${account.username}?`)) void adminManagementService.revokeSessions(account.id).then(() => ue.success("Sessions revoked")).catch((error) => ue.error(error instanceof Error ? error.message : "Could not revoke sessions"));
            }, children: "Revoke Sessions" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: account.is_active ? "destructive" : "default", onClick: () => void status(account, account.is_active ? "deactivate" : "activate"), children: account.is_active ? "Deactivate" : "Activate" })
          ] })
        ] }, account.id)) })
      ] })
    ] })
  ] });
}
export {
  AdminManagementPage as default
};
