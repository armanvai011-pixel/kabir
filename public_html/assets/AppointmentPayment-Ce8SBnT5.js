import { r as reactExports, j as jsxRuntimeExports, B as Button, R as RefreshCw, I as Input, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem, e as Badge, f as Receipt, X, L as Label, C as CircleCheck, g as get, u as ue, p as post } from "./index-CyAEZDKu.js";
import { B as Banknote } from "./banknote-DjTeDbVM.js";
import { S as Settings2 } from "./settings-2-BhSa6jvt.js";
import { F as Funnel } from "./funnel-CU_-UR7J.js";
const appointmentTypes = ["regular", "consultation", "follow-up", "emergency"];
const paymentMethods = [
  { value: "cash", label: "Cash" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank transfer" }
];
function AppointmentPayment() {
  const [rows, setRows] = reactExports.useState([]);
  const [fees, setFees] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [search, setSearch] = reactExports.useState("");
  const [filterDate, setFilterDate] = reactExports.useState("");
  const [filterStatus, setFilterStatus] = reactExports.useState("all");
  const [showFees, setShowFees] = reactExports.useState(false);
  const [selected, setSelected] = reactExports.useState(null);
  const [detail, setDetail] = reactExports.useState(null);
  const [paymentAmount, setPaymentAmount] = reactExports.useState("");
  const [paymentMethod, setPaymentMethod] = reactExports.useState("cash");
  const [submitting, setSubmitting] = reactExports.useState(false);
  const [feeDoctorId, setFeeDoctorId] = reactExports.useState("");
  const [feeType, setFeeType] = reactExports.useState("regular");
  const [feeAmount, setFeeAmount] = reactExports.useState("");
  const [advanceId, setAdvanceId] = reactExports.useState("");
  const [advanceAmount, setAdvanceAmount] = reactExports.useState("");
  async function loadRows() {
    setLoading(true);
    try {
      const result = await get("/appointments/payment.php", {
        action: "list",
        search: search || void 0,
        date: filterDate || void 0,
        payment_status: filterStatus === "all" ? void 0 : filterStatus,
        limit: "200"
      });
      setRows(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load appointment payments");
    } finally {
      setLoading(false);
    }
  }
  async function loadFees() {
    try {
      const result = await get("/appointments/payment.php", { action: "fees" });
      setFees(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load appointment fees");
    }
  }
  reactExports.useEffect(() => {
    loadRows();
  }, [filterDate, filterStatus]);
  reactExports.useEffect(() => {
    if (showFees) loadFees();
  }, [showFees]);
  const filtered = reactExports.useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(
      (row) => {
        var _a, _b, _c, _d;
        return ((_a = row.patient_name) == null ? void 0 : _a.toLowerCase().includes(q)) || ((_b = row.register_number) == null ? void 0 : _b.toLowerCase().includes(q)) || ((_c = row.request_number) == null ? void 0 : _c.toLowerCase().includes(q)) || ((_d = row.doctor_name) == null ? void 0 : _d.toLowerCase().includes(q));
      }
    );
  }, [rows, search]);
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const todayRows = rows.filter((row) => row.appointment_date === today);
  const collectedToday = todayRows.reduce((sum, row) => sum + Number(row.paid || 0), 0);
  const pendingToday = todayRows.reduce((sum, row) => sum + Number(row.outstanding || 0), 0);
  async function openDetail(row) {
    setSelected(row);
    setDetail(null);
    setPaymentAmount("");
    try {
      const result = await get("/appointments/payment.php", {
        action: "detail",
        appointment_id: String(row.id)
      });
      setDetail(result);
      setPaymentAmount(String(result.outstanding || ""));
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load appointment payment");
      setSelected(null);
    }
  }
  async function ensureInvoice() {
    if (!selected) return;
    setSubmitting(true);
    try {
      await post("/appointments/payment.php", { action: "ensure_invoice", appointment_id: selected.id });
      await openDetail(selected);
      await loadRows();
      ue.success("Appointment invoice is ready");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to create appointment invoice");
    } finally {
      setSubmitting(false);
    }
  }
  async function recordPayment() {
    if (!selected) return;
    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      ue.error("Enter a valid payment amount");
      return;
    }
    setSubmitting(true);
    try {
      await post("/appointments/payment.php", {
        action: "record_payment",
        appointment_id: selected.id,
        amount,
        payment_method: paymentMethod,
        idempotency_key: `APT-PAY-${selected.id}-${Date.now()}`
      });
      await openDetail(selected);
      await loadRows();
      ue.success("Central appointment payment recorded");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to record payment");
    } finally {
      setSubmitting(false);
    }
  }
  async function saveFee() {
    const amount = Number(feeAmount);
    if (!feeDoctorId || !Number.isFinite(amount) || amount < 0) {
      ue.error("Doctor ID and a valid fee are required");
      return;
    }
    try {
      await post("/appointments/payment.php", {
        action: "manage_fee",
        doctor_id: Number(feeDoctorId),
        appointment_type: feeType,
        fee: amount,
        effective_start: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
        is_active: true
      });
      setFeeAmount("");
      await loadFees();
      ue.success("Appointment fee saved");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to save appointment fee");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-b border-green-200 bg-green-50 px-4 py-4 md:px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-green-600", children: "Payment / পেমেন্ট" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "flex items-center gap-2 text-xl font-bold text-green-900", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "h-5 w-5 text-green-600" }),
          " Appointment Payment"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => setShowFees((value) => !value), className: "gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "h-4 w-4" }),
          " Fee settings"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: loadRows, className: "gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "h-4 w-4" }),
          " Refresh"
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-5 px-4 py-5 md:px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-green-200 bg-card p-4 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1 text-xs text-muted-foreground", children: "Collected Today" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-2xl font-black text-green-600", children: [
            "৳ ",
            collectedToday.toLocaleString("en-BD")
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-amber-200 bg-card p-4 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1 text-xs text-muted-foreground", children: "Pending Today" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-2xl font-black text-amber-500", children: [
            "৳ ",
            pendingToday.toLocaleString("en-BD")
          ] })
        ] })
      ] }),
      showFees && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 rounded-xl border border-green-200 bg-green-50 p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-green-900", children: "Central appointment fee configuration" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 md:grid-cols-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: feeDoctorId, onChange: (event) => setFeeDoctorId(event.target.value), placeholder: "Doctor user ID" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: feeType, onValueChange: setFeeType, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: appointmentTypes.map((type) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: type, children: type }, type)) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: feeAmount, onChange: (event) => setFeeAmount(event.target.value), placeholder: "Fee (৳)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "bg-green-600 text-white", onClick: saveFee, children: "Save fee" })
        ] }),
        fees.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-2 md:grid-cols-2", children: fees.map((fee) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-green-200 bg-white p-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: fee.doctor_name || `Doctor ID ${fee.doctor_id}` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-2 text-muted-foreground", children: fee.appointment_type }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "float-right font-bold", children: [
            "৳ ",
            Number(fee.fee).toLocaleString("en-BD")
          ] })
        ] }, fee.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Funnel, { className: "h-4 w-4 text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { className: "min-w-48 flex-1", value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Patient, register, reference or doctor" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: filterDate, onChange: (event) => setFilterDate(event.target.value), className: "w-40" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: filterStatus, onValueChange: setFilterStatus, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "w-36", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All status" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "paid", children: "Paid" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "partial", children: "Partial" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "unpaid", children: "Unpaid" })
          ] })
        ] })
      ] }),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-16 text-center text-sm text-muted-foreground", children: "Loading appointments..." }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-16 text-center text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "mx-auto mb-3 h-10 w-10 opacity-30" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "No appointments found" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border bg-card", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b bg-muted/40", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Patient" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Date" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Doctor" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Fee" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Outstanding" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Status" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Actions" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: filtered.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b last:border-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: row.patient_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs text-muted-foreground", children: row.register_number || row.request_number || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-muted-foreground", children: row.appointment_date }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs", children: row.doctor_name || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right font-bold", children: [
            "৳ ",
            Number(row.fee).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right font-semibold", children: [
            "৳ ",
            Number(row.outstanding).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { className: row.payment_status === "paid" ? "bg-emerald-100 text-emerald-700" : row.payment_status === "partial" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700", children: row.payment_status }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: "outline", onClick: () => openDetail(row), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Receipt, { className: "mr-1 h-3 w-3" }),
            " Payment"
          ] }) })
        ] }, row.id)) })
      ] }) })
    ] }),
    selected && detail && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-xl rounded-2xl bg-card shadow-2xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b px-5 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-bold", children: "Appointment payment" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setSelected(null), children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Patient" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: detail.appointment.patient_name })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Registration" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono", children: detail.appointment.register_number || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Doctor" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: detail.appointment.doctor_name || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Appointment" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              detail.appointment.appointment_date,
              " · ",
              detail.appointment.type
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-3 rounded-xl border p-3 text-center text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Fee" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold", children: [
              "৳ ",
              Number(detail.fee.amount).toLocaleString("en-BD")
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Previously paid" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold", children: [
              "৳ ",
              Number(detail.previously_paid).toLocaleString("en-BD")
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Outstanding" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-bold text-amber-600", children: [
              "৳ ",
              Number(detail.outstanding).toLocaleString("en-BD")
            ] })
          ] })
        ] }),
        !detail.invoice ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "w-full bg-green-600 text-white", disabled: submitting, onClick: ensureInvoice, children: "Create or retrieve appointment invoice" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Amount" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: paymentAmount, onChange: (event) => setPaymentAmount(event.target.value) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Payment method" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: paymentMethod, onValueChange: setPaymentMethod, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: paymentMethods.map((method) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: method.value, children: method.label }, method.value)) })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "w-full bg-green-600 text-white", disabled: submitting || detail.outstanding <= 0, onClick: recordPayment, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mr-2 h-4 w-4" }),
            " Record central payment"
          ] }),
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
  AppointmentPayment as default
};
