import { r as reactExports, j as jsxRuntimeExports, n as Stethoscope, L as Label, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem, I as Input, B as Button, C as CircleCheck, R as RefreshCw, e as Badge, g as get, u as ue, p as post } from "./index-CpEDR6yY.js";
import { u as useGetAllPatients } from "./useQueries-BKOZQd73.js";
import { S as Search } from "./search-CISeHbwE.js";
import "./appointments-B_H3hOOx.js";
function ProcedurePayment() {
  const patientQuery = useGetAllPatients();
  const [rows, setRows] = reactExports.useState([]);
  const [catalogue, setCatalogue] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [search, setSearch] = reactExports.useState("");
  const [patientId, setPatientId] = reactExports.useState("");
  const [procedureId, setProcedureId] = reactExports.useState("");
  const [selectedOrder, setSelectedOrder] = reactExports.useState(null);
  const [detail, setDetail] = reactExports.useState(null);
  const [paymentAmount, setPaymentAmount] = reactExports.useState("");
  const [paymentMethod, setPaymentMethod] = reactExports.useState("cash");
  const [plannedAt, setPlannedAt] = reactExports.useState("");
  const [indication, setIndication] = reactExports.useState("");
  const [submitting, setSubmitting] = reactExports.useState(false);
  const [advanceId, setAdvanceId] = reactExports.useState("");
  const [advanceAmount, setAdvanceAmount] = reactExports.useState("");
  async function loadRows() {
    setLoading(true);
    try {
      const result = await get("/procedures/payment.php", {
        action: "list",
        search: search || void 0,
        patient_id: patientId || void 0,
        limit: "200"
      });
      setRows(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load procedures");
    } finally {
      setLoading(false);
    }
  }
  async function loadCatalogue() {
    try {
      const result = await get("/procedures/payment.php", {
        action: "catalogue"
      });
      setCatalogue(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load procedure catalogue");
    }
  }
  reactExports.useEffect(() => {
    loadRows();
    loadCatalogue();
  }, []);
  const patientOptions = reactExports.useMemo(() => patientQuery.data ?? [], [patientQuery.data]);
  async function openDetail(orderId) {
    setSelectedOrder(orderId);
    setDetail(null);
    try {
      const result = await get("/procedures/payment.php", { action: "detail", order_id: String(orderId) });
      setDetail(result);
      setPaymentAmount(String(result.outstanding || ""));
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load procedure detail");
      setSelectedOrder(null);
    }
  }
  async function createOrder() {
    if (!patientId || !procedureId) {
      ue.error("Select a patient and procedure");
      return;
    }
    setSubmitting(true);
    try {
      await post("/procedures/payment.php", {
        action: "create_order",
        patient_id: Number(patientId),
        procedure_id: Number(procedureId),
        planned_at: plannedAt || null,
        clinical_indication: indication || null,
        idempotency_key: `PROC-${patientId}-${procedureId}-${plannedAt || "now"}-${Date.now()}`
      });
      await loadRows();
      ue.success("Central procedure order created");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to create procedure order");
    } finally {
      setSubmitting(false);
    }
  }
  async function ensureInvoice() {
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      await post("/procedures/payment.php", { action: "ensure_invoice", order_id: selectedOrder });
      await openDetail(selectedOrder);
      await loadRows();
      ue.success("Procedure invoice is ready");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to create procedure invoice");
    } finally {
      setSubmitting(false);
    }
  }
  async function recordPayment() {
    if (!selectedOrder) return;
    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      ue.error("Enter a valid payment amount");
      return;
    }
    setSubmitting(true);
    try {
      await post("/procedures/payment.php", {
        action: "record_payment",
        order_id: selectedOrder,
        amount,
        payment_method: paymentMethod,
        idempotency_key: `PROC-PAY-${selectedOrder}-${Date.now()}`
      });
      await openDetail(selectedOrder);
      await loadRows();
      ue.success("Procedure payment recorded");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to record procedure payment");
    } finally {
      setSubmitting(false);
    }
  }
  async function updateClinicalStatus(status) {
    var _a;
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      if (status === "cancelled") {
        await post("/procedures/payment.php", {
          action: "cancel",
          order_id: selectedOrder,
          reason: "Cancelled from Procedure Payment"
        });
      } else if (status === "approved") {
        await post("/procedures/payment.php", {
          action: "approve",
          order_id: selectedOrder
        });
      } else if (status === "scheduled") {
        await post("/procedures/payment.php", {
          action: "schedule",
          order_id: selectedOrder,
          planned_at: ((_a = detail == null ? void 0 : detail.order) == null ? void 0 : _a.planned_at) ?? (/* @__PURE__ */ new Date()).toISOString()
        });
      } else if (status === "completed") {
        await post("/procedures/payment.php", {
          action: "complete",
          order_id: selectedOrder
        });
      } else {
        await post("/procedures/payment.php", {
          action: "update_clinical_status",
          order_id: selectedOrder,
          clinical_status: status
        });
      }
      await openDetail(selectedOrder);
      await loadRows();
      ue.success("Clinical procedure status updated");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to update procedure status");
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-b border-orange-200 bg-orange-50 px-4 py-4 md:px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "flex items-center gap-2 text-xl font-bold text-orange-900", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-5 w-5 text-orange-600" }),
        " Procedure Payment"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-orange-700", children: "Clinical procedure records and central financial transactions remain separate." })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-5 px-4 py-5 md:px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 rounded-xl border border-orange-200 bg-card p-4 md:grid-cols-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Patient" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: patientId, onValueChange: setPatientId, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select patient" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: patientOptions.map((patient) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(patient.id), children: [
              patient.fullName,
              " ",
              patient.registerNumber ? `· ${patient.registerNumber}` : ""
            ] }, patient.id)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Procedure" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: procedureId, onValueChange: setProcedureId, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select procedure" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: catalogue.map((procedure) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(procedure.id), children: [
              procedure.procedure_name,
              " · ৳ ",
              Number(procedure.default_fee).toLocaleString("en-BD")
            ] }, procedure.id)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Planned date" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "datetime-local", value: plannedAt, onChange: (event) => setPlannedAt(event.target.value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinical indication" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: indication, onChange: (event) => setIndication(event.target.value), placeholder: "Optional" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-end", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "w-full bg-orange-600 text-white", disabled: submitting, onClick: createOrder, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mr-2 h-4 w-4" }),
          " Create order"
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded-xl border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "h-4 w-4 text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { className: "min-w-48 flex-1", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Patient, register number or procedure" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: loadRows, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-1 h-4 w-4" }),
          " Refresh"
        ] })
      ] }),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-16 text-center text-sm text-muted-foreground", children: "Loading procedure orders..." }) : rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-16 text-center text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "mx-auto mb-3 h-10 w-10 opacity-30" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "No procedure orders found" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border bg-card", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b bg-muted/40", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Patient" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Procedure" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Clinical status" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Fee" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Outstanding" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Action" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.filter(
          (row) => {
            var _a, _b, _c;
            return !search.trim() || ((_a = row.patient_name) == null ? void 0 : _a.toLowerCase().includes(search.toLowerCase())) || ((_b = row.register_number) == null ? void 0 : _b.toLowerCase().includes(search.toLowerCase())) || ((_c = row.procedure_name_snapshot) == null ? void 0 : _c.toLowerCase().includes(search.toLowerCase()));
          }
        ).map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b last:border-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: row.patient_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground", children: row.register_number || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: row.procedure_name_snapshot }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: row.procedure_code_snapshot || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", children: row.clinical_status }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right font-bold", children: [
            "৳ ",
            Number(row.fee_snapshot).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right font-semibold text-orange-700", children: [
            "৳ ",
            Number(row.outstanding).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => openDetail(row.id), children: "Open" }) })
        ] }, row.id)) })
      ] }) })
    ] }),
    selectedOrder && detail && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-2xl rounded-2xl bg-card shadow-2xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b px-5 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-bold", children: "Procedure order & central payment" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setSelectedOrder(null), className: "text-muted-foreground", children: "Close" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Patient" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: detail.order.patient_name })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Procedure" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: detail.order.procedure_name_snapshot })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Clinical status" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: detail.order.clinical_status })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Outstanding" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold text-orange-700", children: [
              "৳ ",
              Number(detail.outstanding).toLocaleString("en-BD")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: ["approved", "scheduled", "in_progress", "completed", "not_performed", "cancelled"].map((status) => /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: submitting, onClick: () => updateClinicalStatus(status), children: status.replace("_", " ") }, status)) }),
        !detail.invoice ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "w-full bg-orange-600 text-white", disabled: submitting, onClick: ensureInvoice, children: "Create or retrieve procedure invoice" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Amount" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: paymentAmount, onChange: (event) => setPaymentAmount(event.target.value) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Payment method" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: paymentMethod, onValueChange: setPaymentMethod, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "cash", children: "Cash" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "bkash", children: "bKash" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "nagad", children: "Nagad" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "card", children: "Card" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "bank_transfer", children: "Bank transfer" })
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "w-full bg-orange-600 text-white", disabled: submitting || detail.outstanding <= 0, onClick: recordPayment, children: "Record central payment" }),
          Array.isArray(detail.advances) && detail.advances.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2 rounded-lg border p-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: advanceId, onValueChange: setAdvanceId, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Existing advance" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: detail.advances.map((advance) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(advance.id), children: [
                advance.transaction_reference || `PAY-${advance.id}`,
                " · ৳ ",
                Number(advance.unallocated_amount).toLocaleString("en-BD")
              ] }, advance.id)) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: advanceAmount, onChange: (event) => setAdvanceAmount(event.target.value), placeholder: "Advance amount" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: submitting, onClick: applyAdvance, children: "Apply advance" })
          ] })
        ] })
      ] })
    ] }) })
  ] });
}
export {
  ProcedurePayment as default
};
