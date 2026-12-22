import { g as get, r as reactExports, j as jsxRuntimeExports, A as ShieldCheck, B as Button, R as RefreshCw, I as Input, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem, e as Badge, X, u as ue } from "./index-CyAEZDKu.js";
import { L as Lock } from "./lock-rVsMDt6d.js";
import { D as Download } from "./download-B59RrCUQ.js";
import { S as Search } from "./search-8IODYrz_.js";
const auditService = {
  /** Get all audit log entries */
  async getAll(params) {
    const limit = (params == null ? void 0 : params.limit) ?? 50;
    const offset = (params == null ? void 0 : params.offset) ?? 0;
    const result = await get("/audit/list.php", {
      limit,
      page: Math.floor(offset / limit) + 1,
      search: params == null ? void 0 : params.search,
      module: params == null ? void 0 : params.module,
      user_id: params == null ? void 0 : params.userId,
      from: params == null ? void 0 : params.from,
      to: params == null ? void 0 : params.to
    });
    return result.items ?? [];
  },
  /** Get audit entries for a specific user */
  async getByUser(userId) {
    const result = await get("/audit/list.php", { user_id: userId });
    return result.items ?? [];
  },
  /** Get audit entries for a specific action type */
  async getByAction(action) {
    const result = await get("/audit/list.php", { action });
    return result.items ?? [];
  },
  /** Search audit log */
  async search(query) {
    const result = await get("/audit/list.php", { search: query });
    return result.items ?? [];
  },
  async getDetails(id) {
    try {
      return await get("/audit/details.php", { id: String(id) });
    } catch {
      return null;
    }
  }
};
function AuditLog() {
  const [items, setItems] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [forbidden, setForbidden] = reactExports.useState(false);
  const [search, setSearch] = reactExports.useState("");
  const [module, setModule] = reactExports.useState("all");
  const [from, setFrom] = reactExports.useState("");
  const [to, setTo] = reactExports.useState("");
  const [page, setPage] = reactExports.useState(1);
  const [totalPages, setTotalPages] = reactExports.useState(1);
  const [detail, setDetail] = reactExports.useState(null);
  async function load() {
    setLoading(true);
    setForbidden(false);
    try {
      const result = await auditService.getAll({
        limit: 50,
        offset: (page - 1) * 50,
        search,
        module: module === "all" ? void 0 : module,
        from,
        to
      });
      setItems(result);
      setTotalPages(Math.max(1, Math.ceil(result.length / 50)));
    } catch (error) {
      if ((error == null ? void 0 : error.statusCode) === 403) setForbidden(true);
      else ue.error(error instanceof Error ? error.message : "Unable to load audit log");
    } finally {
      setLoading(false);
    }
  }
  reactExports.useEffect(() => {
    load();
  }, [page]);
  async function openDetail(id) {
    const event = await auditService.getDetails(id);
    if (!event) ue.error("Unable to load audit event detail");
    else setDetail(event);
  }
  function exportCsv() {
    const header = ["Timestamp", "User", "Role", "Module", "Action", "Target", "Result"];
    const rows = items.map((item) => [
      item.created_at ?? item.timestamp,
      item.user_name ?? item.userName,
      item.userRole,
      item.module ?? item.entity_type,
      item.action,
      item.entity_id ?? "",
      item.result ?? "success"
    ]);
    const csv = [header, ...rows].map(
      (row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-log-${from || "all"}-to-${to || "all"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
  if (forbidden) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto mt-16 max-w-xl rounded-2xl border bg-card p-8 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "mx-auto mb-3 h-10 w-10 text-amber-600" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg font-bold", children: "Audit Log access denied" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Your role does not include audit-view permission." })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background px-4 py-6 md:px-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-amber-700", children: "Security" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "flex items-center gap-2 text-2xl font-bold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-6 w-6" }),
            " Audit Log"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: load, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-1.5 h-4 w-4" }),
            " Refresh"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: exportCsv, disabled: items.length === 0, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "mr-1.5 h-4 w-4" }),
            " CSV"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end gap-2 rounded-xl border bg-card p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative min-w-48 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { className: "pl-9", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Actor, action, module or entity" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: module, onValueChange: setModule, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "w-40", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All modules" }),
            ["patients", "appointments", "prescriptions", "investigations", "procedures", "financial", "staff", "auth", "settings"].map((name) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: name, children: name }, name))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: from, onChange: (event) => setFrom(event.target.value) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: to, onChange: (event) => setTo(event.target.value) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => {
          setPage(1);
          load();
        }, children: "Apply" })
      ] }),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-20 text-center text-sm text-muted-foreground", children: "Loading audit events..." }) : items.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-20 text-center text-muted-foreground", children: "No audit events found" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border bg-card", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b bg-muted/40", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Time" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Actor" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Module" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Action" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Target" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Result" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "cursor-pointer border-b last:border-0 hover:bg-muted/20", onClick: () => openDetail(item.id), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-muted-foreground", children: item.created_at ?? item.timestamp }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: item.user_name ?? item.userName ?? "System" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: item.userRole ?? "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: item.module ?? item.entity_type ?? "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-mono text-xs", children: item.action }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            item.entity_type ?? "—",
            " #",
            item.entity_id ?? "—"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", children: item.result ?? "success" }) })
        ] }, item.id)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: page <= 1, onClick: () => setPage((value) => value - 1), children: "Previous" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-3 py-2 text-sm text-muted-foreground", children: [
          "Page ",
          page
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: items.length < 50, onClick: () => setPage((value) => value + 1), children: "Next" })
      ] })
    ] }),
    detail && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-xl rounded-2xl bg-card shadow-2xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b px-5 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold", children: [
          "Audit event #",
          detail.id
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setDetail(null), children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 p-5 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Time:" }),
          " ",
          detail.created_at ?? detail.timestamp
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Actor:" }),
          " ",
          detail.user_name ?? detail.userName ?? "System"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Module:" }),
          " ",
          detail.module ?? detail.entity_type ?? "—"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Action:" }),
          " ",
          detail.action
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Target:" }),
          " ",
          detail.entity_type ?? "—",
          " #",
          detail.entity_id ?? "—"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Result:" }),
          " ",
          detail.result ?? "success"
        ] }),
        detail.old_values && /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "overflow-auto rounded bg-muted p-3 text-xs", children: detail.old_values }),
        detail.new_values && /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "overflow-auto rounded bg-muted p-3 text-xs", children: detail.new_values })
      ] })
    ] }) })
  ] });
}
export {
  AuditLog as default
};
