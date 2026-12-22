import { r as reactExports, j as jsxRuntimeExports, B as Button, R as RefreshCw, L as Label, I as Input, g as get, u as ue } from "./index-yWgCw2fO.js";
import { T as TrendingUp } from "./trending-up-Dcu7x1WW.js";
import { D as Download } from "./download-PNCQIl05.js";
import { C as ChartNoAxesColumn } from "./chart-no-axes-column-BMHAZUia.js";
function todayIso() {
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function TotalIncome() {
  const [from, setFrom] = reactExports.useState(todayIso());
  const [to, setTo] = reactExports.useState(todayIso());
  const [report, setReport] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(true);
  async function loadReport() {
    setLoading(true);
    try {
      const data = await get("/payments/total-income.php", {
        from,
        to
      });
      setReport(data);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load income report");
    } finally {
      setLoading(false);
    }
  }
  reactExports.useEffect(() => {
    loadReport();
  }, []);
  function exportCsv() {
    if (!report) return;
    const lines = [
      ["Metric", "Amount (BDT)"],
      ["Gross charges", report.summary.gross_charges],
      ["Payments received", report.summary.payments_received],
      ["Completed refunds", report.summary.completed_refunds],
      ["Net cash received", report.summary.net_cash_received],
      ["Outstanding balance", report.summary.outstanding_balance],
      ["Advance received", report.summary.advance_received],
      ["Available advance", report.summary.available_advance],
      [],
      ["Payment method", "Transactions", "Amount"],
      ...report.payment_methods.map((row) => [row.payment_method, row.transaction_count, row.amount]),
      [],
      ["Revenue category", "Amount"],
      ...report.revenue_by_category.map((row) => [row.category, row.amount])
    ];
    const csv = lines.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `total-income-${from}-to-${to}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  const summary = report == null ? void 0 : report.summary;
  const cards = summary ? [
    ["Gross charges", summary.gross_charges, "text-slate-700"],
    ["Payments received", summary.payments_received, "text-emerald-700"],
    ["Completed refunds", summary.completed_refunds, "text-rose-700"],
    ["Net cash received", summary.net_cash_received, "text-blue-700"],
    ["Outstanding balance", summary.outstanding_balance, "text-amber-700"],
    ["Advance received", summary.advance_received, "text-teal-700"]
  ] : [];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-b bg-blue-50 px-4 py-5 md:px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-blue-600", children: "Financial Report" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "flex items-center gap-2 text-2xl font-black text-blue-900", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { className: "h-6 w-6" }),
            " Total Income"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: loadReport, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-1.5 h-4 w-4" }),
            " Refresh"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: exportCsv, disabled: !report, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "mr-1.5 h-4 w-4" }),
            " CSV"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex flex-wrap items-end gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "From" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: from, onChange: (event) => setFrom(event.target.value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "To" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: to, onChange: (event) => setTo(event.target.value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: loadReport, disabled: loading, children: "Apply" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-7xl space-y-5 px-4 py-6 md:px-6", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-20 text-center text-sm text-muted-foreground", children: "Loading central financial report..." }) : !report ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-20 text-center text-muted-foreground", children: "No report available" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6", children: cards.map(([label, value, color]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: label }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `mt-1 text-xl font-black ${color}`, children: [
          "৳ ",
          Number(value).toLocaleString("en-BD")
        ] })
      ] }, String(label))) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "mb-3 flex items-center gap-2 font-semibold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChartNoAxesColumn, { className: "h-4 w-4" }),
            " Payment methods"
          ] }),
          report.payment_methods.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No successful payments in this period" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: report.payment_methods.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b pb-2 text-sm last:border-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "capitalize", children: row.payment_method }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold", children: [
              "৳ ",
              Number(row.amount).toLocaleString("en-BD"),
              " · ",
              row.transaction_count
            ] })
          ] }, row.payment_method)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "mb-3 flex items-center gap-2 font-semibold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChartNoAxesColumn, { className: "h-4 w-4" }),
            " Revenue by service category"
          ] }),
          report.revenue_by_category.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No invoice items in this period" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: report.revenue_by_category.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b pb-2 text-sm last:border-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "capitalize", children: row.category }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold", children: [
              "৳ ",
              Number(row.amount).toLocaleString("en-BD")
            ] })
          ] }, row.category)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Available advance" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xl font-black text-teal-700", children: [
            "৳ ",
            Number((summary == null ? void 0 : summary.available_advance) ?? 0).toLocaleString("en-BD")
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Transactions" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xl font-black", children: (summary == null ? void 0 : summary.transaction_count) ?? 0 })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Timezone" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm font-semibold", children: report.period.timezone })
        ] })
      ] }),
      (report.reconciliation.duplicate_receipt_references > 0 || report.reconciliation.orphan_allocations > 0) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800", children: [
        "Reconciliation requires review:",
        report.reconciliation.duplicate_receipt_references > 0 && ` ${report.reconciliation.duplicate_receipt_references} duplicate receipt reference(s).`,
        report.reconciliation.orphan_allocations > 0 && ` ${report.reconciliation.orphan_allocations} orphan allocation(s).`
      ] })
    ] }) })
  ] });
}
export {
  TotalIncome as default
};
