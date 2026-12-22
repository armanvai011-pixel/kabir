import { r as reactExports, j as jsxRuntimeExports, L as Label, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem, I as Input, B as Button, R as RefreshCw, e as Badge, g as get, u as ue, p as post } from "./index-B3fWW_kT.js";
import { u as useGetAllPatients } from "./useQueries-Buho6JK3.js";
import { C as CirclePlus } from "./circle-plus-Bs2WRGzd.js";
import { B as Banknote } from "./banknote-Ccd9YFeV.js";
import "./appointments-i67ebf5F.js";
function OtherPayment() {
  const patientQuery = useGetAllPatients();
  const [tab, setTab] = reactExports.useState("new");
  const [categories, setCategories] = reactExports.useState([]);
  const [payments, setPayments] = reactExports.useState([]);
  const [categoryId, setCategoryId] = reactExports.useState("");
  const [patientId, setPatientId] = reactExports.useState("");
  const [amount, setAmount] = reactExports.useState("");
  const [method, setMethod] = reactExports.useState("cash");
  const [notes, setNotes] = reactExports.useState("");
  const [search, setSearch] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(true);
  const [submitting, setSubmitting] = reactExports.useState(false);
  const patients = reactExports.useMemo(() => patientQuery.data ?? [], [patientQuery.data]);
  async function loadCategories() {
    try {
      const result = await get("/financial/other-payments.php", { action: "categories" });
      setCategories(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load payment categories");
    }
  }
  async function loadPayments() {
    setLoading(true);
    try {
      const result = await get("/financial/other-payments.php", {
        action: "history",
        search: search || void 0,
        patient_id: patientId || void 0,
        limit: "200"
      });
      setPayments(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load payment history");
    } finally {
      setLoading(false);
    }
  }
  reactExports.useEffect(() => {
    loadCategories();
    loadPayments();
  }, []);
  async function recordPayment() {
    const value = Number(amount);
    if (!categoryId) {
      ue.error("Select a payment category");
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      ue.error("Enter a valid positive amount");
      return;
    }
    const category = categories.find((item) => item.id === Number(categoryId));
    if ((category == null ? void 0 : category.patient_required) === 1 && !patientId) {
      ue.error("Select a patient for this payment");
      return;
    }
    setSubmitting(true);
    try {
      await post("/financial/other-payments.php", {
        action: tab === "advance" ? "receive_advance" : "record_payment",
        category_id: tab === "advance" ? void 0 : Number(categoryId),
        patient_id: patientId ? Number(patientId) : null,
        amount: value,
        payment_method: method,
        notes,
        payment_date: (/* @__PURE__ */ new Date()).toISOString(),
        idempotency_key: `OTHER-${tab}-${Date.now()}`
      });
      setAmount("");
      setNotes("");
      await loadPayments();
      ue.success(tab === "advance" ? "Patient advance received" : "Other payment recorded");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to record payment");
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-5xl space-y-5 px-4 py-6", "data-ocid": "other_payment.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "h-5 w-5 text-amber-700" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-bold", children: "Other Payment" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Miscellaneous charges and patient advances" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 border-b", children: ["new", "advance", "history"].map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => setTab(item),
        className: `border-b-2 px-4 py-2 text-sm font-medium ${tab === item ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`,
        children: item === "new" ? "New Receipt" : item === "advance" ? "Advance Deposit" : "History"
      },
      item
    )) }),
    (tab === "new" || tab === "advance") && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 rounded-2xl border bg-card p-5", children: [
      tab === "new" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Payment category" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: categoryId, onValueChange: (value) => {
          setCategoryId(value);
          const category = categories.find((item) => item.id === Number(value));
          if ((category == null ? void 0 : category.amount_mode) === "fixed" && category.default_amount != null) {
            setAmount(String(category.default_amount));
          }
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select category" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: categories.map((category) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(category.id), children: [
            category.category_name,
            category.default_amount != null ? ` · ৳${Number(category.default_amount).toLocaleString("en-BD")}` : ""
          ] }, category.id)) })
        ] })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "h-5 w-5 text-teal-600" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-teal-800", children: "Receive a patient advance for later allocation" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Patient" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: patientId, onValueChange: setPatientId, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select patient" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: patients.map((patient) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(patient.id), children: [
              patient.fullName,
              patient.registerNumber ? ` · ${patient.registerNumber}` : ""
            ] }, patient.id)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Amount (৳)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", min: "1", value: amount, onChange: (event) => setAmount(event.target.value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Payment method" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: method, onValueChange: setMethod, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "cash", children: "Cash" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "bkash", children: "bKash" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "nagad", children: "Nagad" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "card", children: "Card" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "bank_transfer", children: "Bank transfer" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Notes" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: notes, onChange: (event) => setNotes(event.target.value), placeholder: "Optional" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "w-full", disabled: submitting, onClick: recordPayment, children: tab === "advance" ? "Receive advance" : "Record payment" })
    ] }),
    tab === "history" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: search, onChange: (event) => setSearch(event.target.value), placeholder: "Search reference, receipt or patient" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: loadPayments, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-1 h-4 w-4" }),
          " Refresh"
        ] })
      ] }),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-16 text-center text-sm text-muted-foreground", children: "Loading payment history..." }) : payments.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-16 text-center text-muted-foreground", children: "No other payments found" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto rounded-xl border", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b bg-muted/40", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Patient" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Reference" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Type" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-right", children: "Amount" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-3 text-left", children: "Status" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: payments.map((payment) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b last:border-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: payment.patient_name || "Non-patient payment" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: payment.register_number || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-mono text-xs", children: payment.receipt_number || payment.transaction_reference || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", children: payment.payment_type }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 text-right font-bold", children: [
            "৳ ",
            Number(payment.amount).toLocaleString("en-BD")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: payment.status })
        ] }, payment.id)) })
      ] }) })
    ] })
  ] });
}
export {
  OtherPayment as default
};
