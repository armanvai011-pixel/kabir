import { a8 as useAdminAuth, s as useEmailAuth, r as reactExports, aY as settingsService, j as jsxRuntimeExports, B as Button, z as LoaderCircle, y as CircleAlert, C as CircleCheck, T as Tabs, k as TabsList, l as TabsTrigger, q as TabsContent, L as Label, e as Badge, u as ue, O as Card, P as CardHeader, ak as CardTitle, au as CardDescription, Q as CardContent, I as Input, ar as Switch } from "./index-BKkG4R2g.js";
import { A as Alert, b as AlertTitle, a as AlertDescription } from "./alert-DEUuMWsh.js";
import { T as Textarea } from "./textarea-VIVefx6h.js";
import { S as Settings2 } from "./settings-2-ZIPJp1Qt.js";
import { R as RotateCcw } from "./rotate-ccw-B_5irmia.js";
import { S as Save } from "./save-DybN9Xtj.js";
const SETTINGS_KEY = "care_management_settings_v1";
const makeDefaultSettings = () => ({
  practice: {
    name: "Dr. Arman Kabir Care",
    phone: "",
    email: "",
    address: "",
    timeZone: "Asia/Dhaka",
    opdEnabled: true,
    ipdEnabled: true
  },
  doctors: [
    {
      id: "arman-kabir",
      name: "Dr. Arman Kabir",
      specialization: "",
      phone: "",
      email: "",
      active: true,
      chamber: {
        address: "",
        visitingDays: "",
        visitingHours: "",
        consultationFee: 0,
        appointmentsRequired: true,
        slotMinutes: 15,
        dailyLimit: 30
      }
    },
    {
      id: "samia-shikder",
      name: "Dr. Samia Shikder",
      specialization: "",
      phone: "",
      email: "",
      active: true,
      chamber: {
        address: "",
        visitingDays: "",
        visitingHours: "",
        consultationFee: 0,
        appointmentsRequired: true,
        slotMinutes: 15,
        dailyLimit: 30
      }
    }
  ],
  hospital: {
    name: "Dr. Arman Kabir Care Hospital",
    address: "",
    departments: "",
    wardsAndBeds: "",
    sharedIndoorAccess: true,
    consultantPolicy: "primary-with-optional-co-consultant"
  },
  patients: {
    idPrefix: "AK",
    sequenceDigits: 6,
    registrationEnabled: true,
    lookupFields: ["patientId", "name", "phone"],
    warnOnDuplicate: true,
    sharedIdentityAcrossOpdIpd: true,
    separateOpdIpdRecords: true
  },
  billing: {
    currency: "BDT",
    ipdBillingCycle: "daily",
    ipdAdvanceRequired: false,
    receiptPrefix: "AK",
    receiptFooter: "",
    printReceiptAfterPayment: false
  },
  general: {
    language: "en",
    dateFormat: "DD/MM/YYYY",
    emailNotifications: true,
    appointmentNotifications: true,
    admissionNotifications: true,
    printHeader: "Dr. Arman Kabir Care",
    printPaperSize: "A4",
    printCopies: 1
  }
});
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function mergeStoredSettings(value) {
  let storedValue = value;
  if (typeof storedValue === "string") {
    try {
      storedValue = JSON.parse(storedValue);
    } catch {
      throw new Error("The saved settings are not valid JSON. No changes were made.");
    }
  }
  if (!isRecord(storedValue)) {
    throw new Error("The saved settings have an unexpected format. No changes were made.");
  }
  const defaults = makeDefaultSettings();
  const stored = storedValue;
  const storedPractice = isRecord(stored.practice) ? stored.practice : {};
  const storedHospital = isRecord(stored.hospital) ? stored.hospital : {};
  const storedPatients = isRecord(stored.patients) ? stored.patients : {};
  const storedBilling = isRecord(stored.billing) ? stored.billing : {};
  const storedGeneral = isRecord(stored.general) ? stored.general : {};
  const storedDoctors = Array.isArray(stored.doctors) ? stored.doctors : [];
  const doctors = defaults.doctors.map((doctor) => {
    const savedDoctor = storedDoctors.find(
      (candidate) => isRecord(candidate) && candidate.id === doctor.id
    );
    const doctorRecord = isRecord(savedDoctor) ? savedDoctor : {};
    const savedChamber = isRecord(doctorRecord.chamber) ? doctorRecord.chamber : {};
    return {
      ...doctor,
      ...doctorRecord,
      id: doctor.id,
      chamber: { ...doctor.chamber, ...savedChamber }
    };
  });
  return {
    ...defaults,
    ...stored,
    practice: { ...defaults.practice, ...storedPractice },
    doctors,
    hospital: { ...defaults.hospital, ...storedHospital },
    patients: {
      ...defaults.patients,
      ...storedPatients,
      sharedIdentityAcrossOpdIpd: typeof storedPatients.sharedIdentityAcrossOpdIpd === "boolean" ? storedPatients.sharedIdentityAcrossOpdIpd : defaults.patients.sharedIdentityAcrossOpdIpd,
      separateOpdIpdRecords: typeof storedPatients.separateOpdIpdRecords === "boolean" ? storedPatients.separateOpdIpdRecords : defaults.patients.separateOpdIpdRecords
    },
    billing: { ...defaults.billing, ...storedBilling },
    general: { ...defaults.general, ...storedGeneral }
  };
}
function Field({
  label,
  value,
  onChange,
  type = "text",
  min,
  max,
  step,
  placeholder,
  disabled = false
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Input,
      {
        type,
        value,
        min,
        max,
        step,
        placeholder,
        disabled,
        onChange: (event) => onChange(event.target.value)
      }
    )
  ] });
}
function TextAreaField({
  label,
  value,
  onChange,
  placeholder
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Textarea,
      {
        value,
        placeholder,
        onChange: (event) => onChange(event.target.value)
      }
    )
  ] });
}
function ToggleField({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-4 rounded-lg border p-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: label }),
      description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: description })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Switch,
      {
        checked,
        disabled: disabled || !onCheckedChange,
        onCheckedChange,
        "aria-label": label
      }
    )
  ] });
}
function SelectField({
  label,
  value,
  onChange,
  options
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "select",
      {
        className: "border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        value,
        onChange: (event) => onChange(event.target.value),
        children: options.map((option) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: option.value, children: option.label }, option.value))
      }
    )
  ] });
}
function SectionCard({
  title,
  description,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-lg", children: title }),
      description && /* @__PURE__ */ jsxRuntimeExports.jsx(CardDescription, { children: description })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-5", children })
  ] });
}
const ROLE_DESCRIPTIONS = [
  ["Admin", "Full system administration and settings management."],
  ["Doctor", "Clinical access according to the assigned doctor role."],
  ["Registrar", "Registration and inpatient workflows according to registrar policy."],
  ["Nurse", "Nursing, medication, and assigned patient workflows."],
  ["Reception", "Reception and appointment workflows according to the existing role policy."],
  ["Staff", "Access remains limited by the existing staff permission set."]
];
function validateSettings(settings) {
  if (!settings.practice.name.trim()) return "Practice name is required.";
  if (!settings.practice.timeZone.trim()) return "Select a practice time zone.";
  if (settings.practice.ipdEnabled && !settings.hospital.name.trim()) {
    return "Hospital name is required while IPD is enabled.";
  }
  if (!settings.patients.idPrefix.trim()) return "Patient ID prefix is required.";
  if (!Number.isInteger(settings.patients.sequenceDigits) || settings.patients.sequenceDigits < 1 || settings.patients.sequenceDigits > 12) {
    return "Patient ID sequence length must be between 1 and 12 digits.";
  }
  if (settings.general.printCopies < 1 || settings.general.printCopies > 10) {
    return "Print copies must be between 1 and 10.";
  }
  for (const doctor of settings.doctors) {
    if (!doctor.name.trim()) return "Each doctor profile needs a name.";
    if (doctor.chamber.consultationFee < 0 || !Number.isFinite(doctor.chamber.consultationFee)) {
      return `Enter a valid OPD consultation fee for ${doctor.name}.`;
    }
    if (doctor.chamber.slotMinutes < 1 || doctor.chamber.dailyLimit < 1) {
      return `Appointment duration and daily limit for ${doctor.name} must be at least 1.`;
    }
    if (doctor.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doctor.email)) {
      return `Enter a valid email address for ${doctor.name}.`;
    }
  }
  if (settings.practice.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.practice.email)) {
    return "Enter a valid practice email address.";
  }
  return null;
}
function Settings() {
  const { isAdmin, isInitializing: adminInitializing } = useAdminAuth();
  const { currentDoctor, isInitializing: userInitializing } = useEmailAuth();
  const canManageSettings = isAdmin || (currentDoctor == null ? void 0 : currentDoctor.role) === "admin";
  const [config, setConfig] = reactExports.useState(makeDefaultSettings);
  const [loadedConfig, setLoadedConfig] = reactExports.useState(makeDefaultSettings);
  const [loading, setLoading] = reactExports.useState(true);
  const [saving, setSaving] = reactExports.useState(false);
  const [loadError, setLoadError] = reactExports.useState(null);
  const [validationError, setValidationError] = reactExports.useState(null);
  const [loaded, setLoaded] = reactExports.useState(false);
  reactExports.useEffect(() => {
    let active = true;
    setLoading(true);
    settingsService.getAll().then((items) => {
      const existing = items.find((item) => item.key === SETTINGS_KEY);
      const nextConfig = existing ? mergeStoredSettings(existing.value) : makeDefaultSettings();
      if (active) {
        setConfig(nextConfig);
        setLoadedConfig(nextConfig);
        setLoaded(true);
        setLoadError(null);
      }
    }).catch((error) => {
      if (active) {
        setLoadError(
          error instanceof Error ? error.message : "Could not load settings."
        );
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const updateConfig = (update) => {
    setConfig((current) => update(current));
    setValidationError(null);
  };
  const updateDoctor = (index, update) => {
    updateConfig((current) => ({
      ...current,
      doctors: current.doctors.map(
        (doctor, doctorIndex) => doctorIndex === index ? update(doctor) : doctor
      )
    }));
  };
  const updateChamber = (index, update) => {
    updateDoctor(index, (doctor) => ({
      ...doctor,
      chamber: update(doctor.chamber)
    }));
  };
  const saveSettings = async () => {
    const validationMessage = validateSettings(config);
    if (validationMessage) {
      setValidationError(validationMessage);
      return;
    }
    setSaving(true);
    setValidationError(null);
    try {
      await settingsService.set(SETTINGS_KEY, config, "practice");
      setLoadedConfig(config);
      setLoaded(true);
      ue.success("Settings saved.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save settings.";
      setValidationError(message);
      ue.error(message);
    } finally {
      setSaving(false);
    }
  };
  const resetSettings = () => {
    setConfig(mergeStoredSettings(loadedConfig));
    setValidationError(null);
    ue.success("Unsaved changes were discarded.");
  };
  const updatePractice = (key, value) => updateConfig((current) => ({
    ...current,
    practice: { ...current.practice, [key]: value }
  }));
  const updateHospital = (key, value) => updateConfig((current) => ({
    ...current,
    hospital: { ...current.hospital, [key]: value }
  }));
  const disabled = loading || Boolean(loadError) || !canManageSettings;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex flex-col justify-between gap-4 sm:flex-row sm:items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "h-6 w-6 text-primary" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold tracking-tight", children: "Practice Settings" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "Configure practice, doctors, chambers, hospital, patients, and billing." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: resetSettings, disabled: loading || saving || !loaded, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "mr-2 h-4 w-4" }),
          "Reset"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => void saveSettings(), disabled: disabled || saving, children: [
          saving ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { className: "mr-2 h-4 w-4" }),
          saving ? "Saving…" : "Save settings"
        ] })
      ] })
    ] }),
    loading && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Loading settings" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: "Reading current configuration from the server." })
    ] }),
    loadError && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { variant: "destructive", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-4 w-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Settings could not be loaded" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDescription, { children: [
        loadError,
        " Saving is disabled to prevent replacing unseen values."
      ] })
    ] }),
    !loading && !loadError && !canManageSettings && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-4 w-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Read-only access" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: "Only an authorized Admin or content administrator can save settings. The server enforces this access policy." })
    ] }),
    validationError && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { variant: "destructive", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-4 w-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Unable to save" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: validationError })
    ] }),
    loaded && !loadError && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: "Configuration is stored in the existing settings database. Patient records and OPD/IPD workflows are not changed here." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("fieldset", { disabled, className: "min-w-0 border-0 p-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Tabs, { defaultValue: "practice", className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsList, { className: "grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-8", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "practice", children: "Practice" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "doctors", children: "Doctors" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "chambers", children: "Chambers" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "hospital", children: "Indoor / Hospital" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "patients", children: "Patients" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "billing", children: "Billing" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "permissions", children: "Users & permissions" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "general", children: "General" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "practice", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: "Practice settings", description: "Core contact and service availability for this practice.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Application / practice name", value: config.practice.name, disabled, onChange: (value) => updatePractice("name", value) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Practice phone", type: "tel", value: config.practice.phone, disabled, onChange: (value) => updatePractice("phone", value) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Practice email", type: "email", value: config.practice.email, disabled, onChange: (value) => updatePractice("email", value) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Time zone", value: config.practice.timeZone, disabled, placeholder: "Asia/Dhaka", onChange: (value) => updatePractice("timeZone", value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TextAreaField, { label: "Practice address", value: config.practice.address, onChange: (value) => updatePractice("address", value) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Outpatient (OPD) enabled", checked: config.practice.opdEnabled, onCheckedChange: (checked) => updatePractice("opdEnabled", checked), disabled }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Inpatient (IPD) enabled", checked: config.practice.ipdEnabled, onCheckedChange: (checked) => updatePractice("ipdEnabled", checked), disabled })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "doctors", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 xl:grid-cols-2", children: config.doctors.map((doctor, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: doctor.name, description: "Doctor profile and active status. Each profile is independent.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Doctor name", value: doctor.name, disabled, onChange: (value) => updateDoctor(index, (current) => ({ ...current, name: value })) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Specialization", value: doctor.specialization, disabled, onChange: (value) => updateDoctor(index, (current) => ({ ...current, specialization: value })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Contact phone", type: "tel", value: doctor.phone, disabled, onChange: (value) => updateDoctor(index, (current) => ({ ...current, phone: value })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Contact email", type: "email", value: doctor.email, disabled, onChange: (value) => updateDoctor(index, (current) => ({ ...current, email: value })) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Doctor active", checked: doctor.active, onCheckedChange: (checked) => updateDoctor(index, (current) => ({ ...current, active: checked })), disabled })
      ] }, doctor.id)) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "chambers", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 xl:grid-cols-2", children: config.doctors.map((doctor, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: `${doctor.name} — chamber`, description: "Separate OPD location, schedule, fee, and appointment limits.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TextAreaField, { label: "Chamber address", value: doctor.chamber.address, onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, address: value })) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Visiting days", value: doctor.chamber.visitingDays, disabled, placeholder: "e.g. Sunday, Tuesday, Thursday", onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, visitingDays: value })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Visiting hours", value: doctor.chamber.visitingHours, disabled, placeholder: "e.g. 5:00 PM – 9:00 PM", onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, visitingHours: value })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Consultation fee (BDT)", type: "number", min: 0, step: 1, value: doctor.chamber.consultationFee, disabled, onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, consultationFee: Number(value) })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Appointment slot (minutes)", type: "number", min: 1, step: 1, value: doctor.chamber.slotMinutes, disabled, onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, slotMinutes: Number(value) })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Daily appointment limit", type: "number", min: 1, step: 1, value: doctor.chamber.dailyLimit, disabled, onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, dailyLimit: Number(value) })) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Appointment required", description: "Appointments remain in this doctor's separate OPD list.", checked: doctor.chamber.appointmentsRequired, onCheckedChange: (checked) => updateChamber(index, (chamber) => ({ ...chamber, appointmentsRequired: checked })), disabled })
      ] }, doctor.id)) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "hospital", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: "Indoor / hospital settings", description: "Shared inpatient configuration for both authorized primary doctors.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Hospital name", value: config.hospital.name, disabled, onChange: (value) => updateHospital("name", value) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TextAreaField, { label: "Hospital address", value: config.hospital.address, onChange: (value) => updateHospital("address", value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TextAreaField, { label: "Departments", value: config.hospital.departments, placeholder: "Enter departments separated by commas", onChange: (value) => updateHospital("departments", value) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TextAreaField, { label: "Wards and bed capacity", value: config.hospital.wardsAndBeds, placeholder: "One ward per line, for example: General Ward — 24 beds", onChange: (value) => updateHospital("wardsAndBeds", value) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Shared indoor access for both primary doctors", description: "Shared inpatient configuration; chamber OPD lists and appointments remain separate.", checked: true, disabled: true }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SelectField,
          {
            label: "Consultant assignment policy",
            value: config.hospital.consultantPolicy,
            onChange: (value) => updateHospital("consultantPolicy", value),
            options: [
              { value: "primary-with-optional-co-consultant", label: "One primary consultant; optional co-consultant" },
              { value: "primary-required", label: "Primary consultant required; no co-consultant by default" }
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "patients", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: "Patient settings", description: "Shared identity with distinct OPD and IPD records.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Patient ID prefix", value: config.patients.idPrefix, disabled, onChange: (value) => updateConfig((current) => ({ ...current, patients: { ...current.patients, idPrefix: value } })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "ID sequence digits", type: "number", min: 1, max: 12, value: config.patients.sequenceDigits, disabled, onChange: (value) => updateConfig((current) => ({ ...current, patients: { ...current.patients, sequenceDigits: Number(value) } })) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          TextAreaField,
          {
            label: "Patient lookup preferences",
            value: config.patients.lookupFields.join(", "),
            placeholder: "Patient ID, name, phone",
            onChange: (value) => updateConfig((current) => ({
              ...current,
              patients: {
                ...current.patients,
                lookupFields: value.split(",").map((field) => field.trim()).filter(Boolean)
              }
            }))
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Patient registration enabled", checked: config.patients.registrationEnabled, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, patients: { ...current.patients, registrationEnabled: checked } })), disabled }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Warn on possible duplicate patient", checked: config.patients.warnOnDuplicate, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, patients: { ...current.patients, warnOnDuplicate: checked } })), disabled })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-4 w-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Patient identity and records are protected" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: "Both doctors use the same patient identity database. OPD visits and appointments stay separate from IPD admissions; these fixed safeguards cannot be disabled here." })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "billing", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: "Billing settings", description: "OPD fees are maintained independently on each doctor's chamber profile.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Currency" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-9 items-center rounded-md border bg-muted px-3 text-sm", children: "BDT — Bangladeshi Taka" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SelectField,
            {
              label: "IPD billing cycle",
              value: config.billing.ipdBillingCycle,
              onChange: (value) => updateConfig((current) => ({ ...current, billing: { ...current.billing, ipdBillingCycle: value } })),
              options: [
                { value: "daily", label: "Daily" },
                { value: "weekly", label: "Weekly" },
                { value: "discharge", label: "At discharge" }
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Receipt number prefix", value: config.billing.receiptPrefix, disabled, onChange: (value) => updateConfig((current) => ({ ...current, billing: { ...current.billing, receiptPrefix: value } })) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: "Separate OPD consultation fees" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 md:grid-cols-2", children: config.doctors.map((doctor, index) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            Field,
            {
              label: `${doctor.name} fee (BDT)`,
              type: "number",
              min: 0,
              step: 1,
              value: doctor.chamber.consultationFee,
              disabled,
              onChange: (value) => updateChamber(index, (chamber) => ({ ...chamber, consultationFee: Number(value) }))
            },
            doctor.id
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Require IPD advance payment", checked: config.billing.ipdAdvanceRequired, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, billing: { ...current.billing, ipdAdvanceRequired: checked } })), disabled }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Print receipt after payment", checked: config.billing.printReceiptAfterPayment, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, billing: { ...current.billing, printReceiptAfterPayment: checked } })), disabled }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TextAreaField, { label: "Receipt footer", value: config.billing.receiptFooter, onChange: (value) => updateConfig((current) => ({ ...current, billing: { ...current.billing, receiptFooter: value } })) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "permissions", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: "User & permission settings", description: "Role definitions continue to use the existing server-side and frontend permission architecture.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y rounded-lg border", children: ROLE_DESCRIPTIONS.map(([role, description]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: role }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: description })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "secondary", children: "Existing role policy" })
        ] }, role)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-4 w-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: "This page does not create roles or edit permission grants. Saving settings is restricted by the existing API to Admin and admin_content sessions; the API remains authoritative." })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "general", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SectionCard, { title: "General settings", description: "Language, date display, notifications, and print defaults.", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SelectField,
            {
              label: "Language",
              value: config.general.language,
              onChange: (value) => updateConfig((current) => ({ ...current, general: { ...current.general, language: value } })),
              options: [
                { value: "en", label: "English" },
                { value: "bn", label: "বাংলা (Bangla)" }
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SelectField,
            {
              label: "Date format",
              value: config.general.dateFormat,
              onChange: (value) => updateConfig((current) => ({ ...current, general: { ...current.general, dateFormat: value } })),
              options: [
                { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                { value: "YYYY-MM-DD", label: "YYYY-MM-DD" }
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Print header", value: config.general.printHeader, disabled, onChange: (value) => updateConfig((current) => ({ ...current, general: { ...current.general, printHeader: value } })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SelectField,
            {
              label: "Print paper size",
              value: config.general.printPaperSize,
              onChange: (value) => updateConfig((current) => ({ ...current, general: { ...current.general, printPaperSize: value } })),
              options: [
                { value: "A4", label: "A4" },
                { value: "A5", label: "A5" },
                { value: "Letter", label: "Letter" }
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Print copies", type: "number", min: 1, max: 10, value: config.general.printCopies, disabled, onChange: (value) => updateConfig((current) => ({ ...current, general: { ...current.general, printCopies: Number(value) } })) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Email notifications", checked: config.general.emailNotifications, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, general: { ...current.general, emailNotifications: checked } })), disabled }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Appointment notifications", checked: config.general.appointmentNotifications, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, general: { ...current.general, appointmentNotifications: checked } })), disabled }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ToggleField, { label: "Admission notifications", checked: config.general.admissionNotifications, onCheckedChange: (checked) => updateConfig((current) => ({ ...current, general: { ...current.general, admissionNotifications: checked } })), disabled })
        ] })
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "pb-4 text-center text-xs text-muted-foreground", children: [
      "© ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      " Dr. Arman Kabir Care — Healthcare Management System."
    ] }),
    adminInitializing || userInitializing ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Checking administrator access" }) : null
  ] });
}
export {
  Settings as default
};
