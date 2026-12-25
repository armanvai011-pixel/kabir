import { r as reactExports, j as jsxRuntimeExports, aG as Wallet, B as Button, I as Input, R as RefreshCw, a1 as TriangleAlert, g as get, u as ue } from "./index-BxaF5zqw.js";
import { D as Download } from "./download-C33qquyO.js";
import { S as Search } from "./search-B_pvL2Vk.js";
function OutstandingBalances() {
  const [search, setSearch] = reactExports.useState("");
  const [rows, setRows] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  async function loadBalances() {
    setLoading(true);
    try {
      const result = await get("/payments/outstanding.php", {
        search: search || void 0
      });
      setRows(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load outstanding balances");
    } finally {
      setLoading(false);
    }
  }
  reactExports.useEffect(() => {
    loadBalances();
  }, []);
  const filtered = reactExports.useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(
      (row) => {
        var _a, _b, _c, _d;
        return ((_a = row.patient_name) == null ? void 0 : _a.toLowerCase().includes(q)) || ((_b = row.register_number) == null ? void 0 : _b.toLowerCase().includes(q)) || ((_c = row.invoice_number) == null ? void 0 : _c.toLowerCase().includes(q)) || ((_d = row.phone) == null ? void 0 : _d.includes(q));
      }
    );
  }, [rows, search]);
  const totalOutstanding = filtered.reduce((sum, row) => sum + Number(row.balance_due || 0), 0);
  const overdueCount = filtered.filter((row) => row.payment_status === "overdue").length;
  function exportCSV() {
    const headers = ["Patient", "Register No.", "Invoice", "Invoice Date", "Total", "Paid", "Refunded", "Balance", "Status"];
    const lines = filtered.map((row) => [
      row.patient_name,
      row.register_number,
      row.invoice_number,
      row.invoice_date,
      row.total_billed,
      row.total_paid,
      row.refunded_amount,
      row.balance_due,
      row.payment_status
    ].map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[headers.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `outstanding-balances-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background", "data-ocid": "outstanding_balances.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-red-600 text-white px-4 sm:px-6 py-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-6xl mx-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-red-200 text-xs", children: "Finance" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "text-2xl font-black flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { className: "h-6 w-6" }),
            " Outstanding Balances"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", className: "bg-white text-red-700 hover:bg-red-50", onClick: exportCSV, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "mr-1.5 h-4 w-4" }),
          " CSV"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-5 flex flex-wrap gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-white/15 p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-red-100", children: "Total Outstanding" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-3xl font-black", children: [
            "৳ ",
            totalOutstanding.toLocaleString("en-BD")
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-white/15 p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-red-100", children: "Invoices" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-3xl font-black", children: filtered.length })
        ] }),
        overdueCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-red-800/40 p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-red-200", children: "Overdue" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-3xl font-black", children: overdueCount })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              className: "pl-9",
              placeholder: "Search patient, register number or invoice",
              value: search,
              onChange: (event) => setSearch(event.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: loadBalances, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-1.5 h-4 w-4" }),
          " Refresh"
        ] })
      ] }),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-20 text-center text-sm text-muted-foreground", children: "Loading outstanding balances..." }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-20 text-center text-muted-foreground", "data-ocid": "outstanding.empty_state", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { className: "mx-auto mb-3 h-12 w-12 opacity-20" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "No outstanding balances" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border bg-card", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b bg-muted/40", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Patient" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Invoice" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Billed" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Paid" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Balance" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Status" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: filtered.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b last:border-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: row.patient_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: row.register_number || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs", children: row.invoice_number }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: row.invoice_date })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right", children: [
            "৳",
            Number(row.total_billed).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right", children: [
            "৳",
            Number(row.total_paid).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right font-semibold text-red-700", children: [
            "৳",
            Number(row.balance_due).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: row.payment_status === "overdue" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 text-xs font-semibold text-red-600", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-3 w-3" }),
            " Overdue"
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs capitalize", children: row.payment_status }) })
        ] }, row.invoice_id)) })
      ] }) })
    ] })
  ] });
}
export {
  OutstandingBalances as default
};
