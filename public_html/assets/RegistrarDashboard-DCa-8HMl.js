import { a3 as useNavigate, r as reactExports, j as jsxRuntimeExports, A as ShieldCheck, B as Button, U as Users, R as RefreshCw, I as Input, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem, e as Badge, o as BedDouble, D as Dialog, t as DialogContent, v as DialogHeader, w as DialogTitle, L as Label, X, C as CircleCheck, g as get, u as ue, p as post } from "./index-DlIfFdQC.js";
import { u as useRolePermissions } from "./useRolePermissions-BX65Yg5_.js";
import { P as Plus } from "./plus-B4yDFaYy.js";
import { S as Search } from "./search-kK-peVoJ.js";
function RegistrarDashboard() {
  const permissions = useRolePermissions();
  const navigate = useNavigate();
  const [admissions, setAdmissions] = reactExports.useState([]);
  const [beds, setBeds] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [search, setSearch] = reactExports.useState("");
  const [statusFilter, setStatusFilter] = reactExports.useState("all");
  const [wardFilter, setWardFilter] = reactExports.useState("all");
  const [showNew, setShowNew] = reactExports.useState(false);
  const [selectedAdmission, setSelectedAdmission] = reactExports.useState(null);
  const [selectedBed, setSelectedBed] = reactExports.useState("");
  const [patientSearch, setPatientSearch] = reactExports.useState("");
  const [patientMatches, setPatientMatches] = reactExports.useState([]);
  const [selectedPatient, setSelectedPatient] = reactExports.useState(null);
  const [admissionReason, setAdmissionReason] = reactExports.useState("");
  const [department, setDepartment] = reactExports.useState("");
  const [ward, setWard] = reactExports.useState("");
  const [admissionDate, setAdmissionDate] = reactExports.useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 16));
  const [submitting, setSubmitting] = reactExports.useState(false);
  const [showRegister, setShowRegister] = reactExports.useState(false);
  const [newPatientName, setNewPatientName] = reactExports.useState("");
  const [newPatientGender, setNewPatientGender] = reactExports.useState("male");
  const [newPatientPhone, setNewPatientPhone] = reactExports.useState("");
  const [newPatientDob, setNewPatientDob] = reactExports.useState("");
  async function loadAdmissions() {
    setLoading(true);
    try {
      const result = await get("/admissions/list.php", {
        limit: "200",
        status: statusFilter === "all" ? void 0 : statusFilter,
        ward: wardFilter === "all" ? void 0 : wardFilter,
        search: search.trim() || void 0
      });
      setAdmissions(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load admissions");
    } finally {
      setLoading(false);
    }
  }
  async function loadBeds() {
    try {
      const result = await get("/beds/list.php", { limit: "500" });
      setBeds(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to load beds");
    }
  }
  reactExports.useEffect(() => {
    loadAdmissions();
    loadBeds();
  }, [statusFilter, wardFilter, search]);
  const wards = reactExports.useMemo(
    () => [...new Set(beds.map((bed) => bed.ward).filter((value) => Boolean(value)))],
    [beds]
  );
  const availableBeds = reactExports.useMemo(
    () => beds.filter((bed) => bed.status === "available"),
    [beds]
  );
  const filteredAdmissions = reactExports.useMemo(() => {
    return admissions.filter((admission) => {
      var _a, _b, _c;
      if (wardFilter !== "all" && admission.ward !== wardFilter) return false;
      if (!search.trim()) return true;
      const query = search.toLowerCase();
      return ((_a = admission.patient_name) == null ? void 0 : _a.toLowerCase().includes(query)) || ((_b = admission.register_number) == null ? void 0 : _b.toLowerCase().includes(query)) || ((_c = admission.bed_number) == null ? void 0 : _c.toLowerCase().includes(query));
    });
  }, [admissions, search, wardFilter]);
  async function searchPatients() {
    if (!patientSearch.trim()) {
      ue.error("Enter a patient name or register number");
      return;
    }
    try {
      const result = await get("/patients/list.php", {
        search: patientSearch,
        limit: "20"
      });
      setPatientMatches(result.items ?? []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to search patients");
    }
  }
  async function registerPatient() {
    if (!permissions.canRegisterPatients) {
      ue.error("You do not have permission to register patients");
      return;
    }
    if (!newPatientName.trim()) {
      ue.error("Patient name is required");
      return;
    }
    setSubmitting(true);
    try {
      const patient = await post("/patients/create.php", {
        fullName: newPatientName.trim(),
        gender: newPatientGender,
        phone: newPatientPhone.trim() || null,
        dateOfBirth: newPatientDob || null,
        patientType: "outdoor",
        registrationComplete: true
      });
      setSelectedPatient(patient);
      setShowRegister(false);
      setNewPatientName("");
      setNewPatientPhone("");
      setNewPatientDob("");
      ue.success("Central patient registered; no admission was created");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to register patient");
    } finally {
      setSubmitting(false);
    }
  }
  async function createAdmission() {
    if (!selectedPatient) {
      ue.error("Select or verify a patient");
      return;
    }
    if (!admissionReason.trim()) {
      ue.error("Admission reason is required");
      return;
    }
    setSubmitting(true);
    try {
      await post("/admissions/create.php", {
        patientId: selectedPatient.id,
        admissionDate,
        ward,
        department,
        diagnosis: admissionReason,
        bedId: selectedBed ? Number(selectedBed) : null
      });
      setShowNew(false);
      setSelectedPatient(null);
      setSelectedBed("");
      setAdmissionReason("");
      setWard("");
      setDepartment("");
      await Promise.all([loadAdmissions(), loadBeds()]);
      ue.success("Central admission created");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to create admission");
    } finally {
      setSubmitting(false);
    }
  }
  async function transferBed() {
    if (!selectedAdmission || !selectedBed) return;
    setSubmitting(true);
    try {
      await post("/beds/transfer.php", {
        admissionId: selectedAdmission.id,
        bedId: Number(selectedBed)
      });
      setSelectedAdmission(null);
      setSelectedBed("");
      await Promise.all([loadAdmissions(), loadBeds()]);
      ue.success("Bed transfer completed");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to transfer bed");
    } finally {
      setSubmitting(false);
    }
  }
  async function dischargeAdmission() {
    if (!selectedAdmission) return;
    setSubmitting(true);
    try {
      await post("/admissions/discharge.php", {
        id: selectedAdmission.id,
        dischargeSummary: "Discharge processed from Registrar Dashboard"
      });
      setSelectedAdmission(null);
      await Promise.all([loadAdmissions(), loadBeds()]);
      ue.success("Admission discharged and bed released");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Unable to discharge admission");
    } finally {
      setSubmitting(false);
    }
  }
  if (!permissions.canViewAllAdmittedPatients && !permissions.canViewDepartmentPatients && permissions.canManageAdmissions === false) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto mt-16 max-w-md p-8 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "mx-auto mb-3 h-12 w-12 text-muted-foreground" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mb-2 text-lg font-bold", children: "Access Restricted" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "This page requires registrar or administrator access." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "mt-4", variant: "outline", onClick: () => navigate({ to: "/Dashboard" }), children: "Go to Dashboard" })
    ] });
  }
  const admittedCount = admissions.filter((row) => row.status === "admitted").length;
  admissions.filter((row) => row.status === "discharged").length;
  const pendingCount = admissions.filter((row) => row.status === "pending").length;
  const bedAwaitingCount = admissions.filter((row) => !row.bed_number && row.status !== "discharged").length;
  const consultantAwaitingCount = admissions.filter((row) => !row.admitting_doctor && row.status !== "discharged").length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-h-0 flex-col bg-background", "data-ocid": "registrar.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-shrink-0 border-b border-border bg-card px-4 py-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: "h-5 w-5 text-green-700" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-base font-bold", children: "Registrar Admissions" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              admittedCount,
              " admitted · ",
              pendingCount,
              " pending · ",
              bedAwaitingCount,
              " await bed · ",
              consultantAwaitingCount,
              " await consultant"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", size: "sm", onClick: () => {
            loadAdmissions();
            loadBeds();
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-1 h-4 w-4" }),
            " Refresh"
          ] }),
          permissions.canManageAdmissions !== false && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", className: "bg-green-700 hover:bg-green-800", onClick: () => setShowNew(true), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "mr-1 h-4 w-4" }),
            " New Admission"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative min-w-[180px] flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Search patient, bed or register no.", value: search, onChange: (event) => setSearch(event.target.value), className: "h-8 pl-8 text-xs" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: statusFilter, onValueChange: setStatusFilter, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "h-8 w-36 text-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Status" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All statuses" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "admitted", children: "Admitted" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "pending", children: "Pending" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "discharging", children: "Discharging" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "discharged", children: "Discharged" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: wardFilter, onValueChange: setWardFilter, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "h-8 w-32 text-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Ward" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All wards" }),
            wards.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: item, children: item }, item))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", className: "h-8 px-2.5 text-xs", children: [
          filteredAdmissions.length,
          " shown"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto p-4", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-16 text-center text-sm text-muted-foreground", children: "Loading central admissions..." }) : filteredAdmissions.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-16 text-center text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(BedDouble, { className: "mx-auto mb-3 h-12 w-12 opacity-30" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "No admissions match the filters" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3", children: filteredAdmissions.map((admission) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setSelectedAdmission(admission), className: "rounded-xl border bg-card p-4 text-left hover:border-green-400", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: admission.patient_name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "Admission #",
            admission.id
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "capitalize", children: admission.status })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: admission.admission_date }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: admission.department || "No department" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(BedDouble, { className: "h-3 w-3" }),
          " ",
          admission.bed_number || "No bed"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: admission.doctor_name || "No consultant" })
      ] })
    ] }, admission.id)) }) }),
    showNew && /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (open) => !open && setShowNew(false), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-2xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "New Central Admission" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: patientSearch, onChange: (event) => setPatientSearch(event.target.value), placeholder: "Search patient name or register number" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: searchPatients, children: "Search" }),
          permissions.canRegisterPatients && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => setShowRegister((current) => !current), children: "Register New" })
        ] }),
        showRegister && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 rounded-lg border p-3 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Full name *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: newPatientName, onChange: (event) => setNewPatientName(event.target.value) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Gender *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: newPatientGender, onValueChange: setNewPatientGender, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "male", children: "Male" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "female", children: "Female" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "other", children: "Other" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Phone" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: newPatientPhone, onChange: (event) => setNewPatientPhone(event.target.value) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Date of birth" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: newPatientDob, onChange: (event) => setNewPatientDob(event.target.value) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:col-span-2 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: submitting, onClick: registerPatient, children: "Register Central Patient" }) })
        ] }),
        patientMatches.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-40 space-y-2 overflow-y-auto", children: patientMatches.map((patient) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setSelectedPatient(patient), className: `w-full rounded-lg border p-3 text-left ${(selectedPatient == null ? void 0 : selectedPatient.id) === patient.id ? "border-green-500 bg-green-50" : ""}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: patient.full_name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            patient.register_number || "No register number",
            " · Patient #",
            patient.id
          ] })
        ] }, patient.id)) }),
        selectedPatient && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold text-green-700", children: [
          "Selected: ",
          selectedPatient.full_name
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Admission date/time" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "datetime-local", value: admissionDate, onChange: (event) => setAdmissionDate(event.target.value) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Ward" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: ward, onChange: (event) => setWard(event.target.value), placeholder: "Ward" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Department" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: department, onChange: (event) => setDepartment(event.target.value), placeholder: "Department" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Available bed" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: selectedBed, onValueChange: setSelectedBed, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Optional bed" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: availableBeds.map((bed) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(bed.id), children: [
                bed.bed_number,
                " · ",
                bed.ward || "General"
              ] }, bed.id)) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Admission reason *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: admissionReason, onChange: (event) => setAdmissionReason(event.target.value), placeholder: "Reason" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => setShowNew(false), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "mr-1 h-4 w-4" }),
            " Cancel"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { disabled: submitting, className: "bg-green-700", onClick: createAdmission, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mr-1 h-4 w-4" }),
            " Create Admission"
          ] })
        ] })
      ] })
    ] }) }),
    selectedAdmission && /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (open) => !open && setSelectedAdmission(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
        "Admission #",
        selectedAdmission.id
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Patient" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: selectedAdmission.patient_name })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Status" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "capitalize", children: selectedAdmission.status })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Bed" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: selectedAdmission.bed_number || "Unassigned" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Department" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: selectedAdmission.department || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Admission ID" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              "#",
              selectedAdmission.id
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-muted-foreground", children: "Patient ID" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              "#",
              selectedAdmission.patient_id
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", onClick: () => {
          window.location.href = `/PatientProfile?id=${selectedAdmission.patient_id}`;
        }, children: "Open Central Patient Profile" }),
        selectedAdmission.status !== "discharged" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Transfer destination bed" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: selectedBed, onValueChange: setSelectedBed, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select available bed" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: availableBeds.map((bed) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(bed.id), children: [
                bed.bed_number,
                " · ",
                bed.ward || "General"
              ] }, bed.id)) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: submitting || !selectedBed, onClick: transferBed, children: "Transfer Bed" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: submitting, className: "bg-green-700", onClick: dischargeAdmission, children: "Process Discharge" })
          ] })
        ] })
      ] })
    ] }) })
  ] });
}
export {
  RegistrarDashboard as default
};
