import { p as post, as as upload, g as get, r as reactExports, j as jsxRuntimeExports, B as Button, O as Card, P as CardHeader, ak as CardTitle, Q as CardContent, L as Label, I as Input, ar as Switch, u as ue } from "./index-BoQgSw6v.js";
import { d as doctors } from "./doctorsData-BL86G0pK.js";
const doctorCvService = {
  getPublic: (doctorKey) => get("/doctor-cv/get.php", { doctor_id: doctorKey }),
  getAdmin: (doctorKey) => get("/doctor-cv/admin-get.php", { doctor_id: doctorKey }),
  save: (cv) => post("/doctor-cv/save.php", cv),
  remove: (doctorKey) => post("/doctor-cv/delete.php", { doctor_key: doctorKey }),
  migrate: (defaults) => post("/doctor-cv/migrate.php", { defaults }),
  uploadPdf: (doctorKey, file) => {
    const form = new FormData();
    form.append("doctor_key", doctorKey);
    form.append("pdf", file);
    return upload("/doctor-cv/upload-pdf.php", form);
  },
  deletePdf: (doctorKey) => post("/doctor-cv/delete-pdf.php", { doctor_key: doctorKey })
};
const emptyCv = (doctorKey) => ({
  doctor_key: doctorKey,
  doctor_name_en: doctorKey === "arman" ? "Dr. Arman Kabir" : "Dr. Samia Shikder",
  doctor_name_bn: "",
  pdf_path: null,
  is_published: true,
  is_visible: true,
  display_order: 0,
  qualifications: [],
  experience: [],
  publications: [],
  awards: [],
  memberships: []
});
function EntryList({ title, entries, fields, onChange }) {
  const labels = { degree: "Degree", institution: "Institution", year: "Year", title: "Title", period: "Period", text: "Text" };
  const move = (index, offset) => {
    const next = [...entries];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next.map((entry, i) => ({ ...entry, display_order: i, is_visible: entry.is_visible ?? true })));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: title }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
      entries.map((entry, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 rounded-lg border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-2 sm:grid-cols-2", children: fields.map((field) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: labels[field] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: entry[field] || "", onChange: (e) => onChange(entries.map((row, i) => i === index ? { ...row, [field]: e.target.value } : row)) })
        ] }, field)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(entry.is_visible), onCheckedChange: (checked) => onChange(entries.map((row, i) => i === index ? { ...row, is_visible: checked } : row)) }),
            "Visible"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => move(index, -1), children: "Up" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => move(index, 1), children: "Down" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: () => onChange(entries.filter((_, i) => i !== index)), children: "Delete" })
        ] })
      ] }, entry.id ?? `entry-${index}`)),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => onChange([...entries, { display_order: entries.length, is_visible: true, ...Object.fromEntries(fields.map((field) => [field, ""])) }]), children: [
        "Add ",
        title.replace(/s$/, "")
      ] })
    ] })
  ] });
}
function CvManagementPage() {
  const [doctorKey, setDoctorKey] = reactExports.useState("arman");
  const [cv, setCv] = reactExports.useState(emptyCv("arman"));
  const [saving, setSaving] = reactExports.useState(false);
  const load = async (key) => {
    try {
      const value = await doctorCvService.getAdmin(key);
      setCv({ ...value, is_published: Boolean(value.is_published), is_visible: Boolean(value.is_visible), qualifications: value.qualifications || [], experience: value.experience || [], publications: value.publications || [], awards: value.awards || [], memberships: value.memberships || [] });
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load CV.");
      setCv(emptyCv(key));
    }
  };
  reactExports.useEffect(() => {
    void load(doctorKey);
  }, [doctorKey]);
  const save = async () => {
    setSaving(true);
    try {
      await doctorCvService.save(cv);
      ue.success("CV saved successfully.");
      await load(doctorKey);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Failed to save CV.");
    } finally {
      setSaving(false);
    }
  };
  const upload2 = async (file) => {
    if (!file) return;
    try {
      const result = await doctorCvService.uploadPdf(doctorKey, file);
      setCv((current) => ({ ...current, pdf_path: result.pdf_path }));
      ue.success("CV PDF uploaded.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "PDF upload failed.");
    }
  };
  const removePdf = async () => {
    if (!confirm("Remove this CV PDF?")) return;
    await doctorCvService.deletePdf(doctorKey);
    setCv((current) => ({ ...current, pdf_path: null }));
    ue.success("CV PDF removed.");
  };
  const removeCv = async () => {
    if (!confirm("Delete this doctor's entire CV?")) return;
    await doctorCvService.remove(doctorKey);
    setCv(emptyCv(doctorKey));
    ue.success("CV deleted.");
  };
  const migrate = async () => {
    if (!confirm("Import legacy CV data into empty CV records and sections?")) return;
    const defaults = Object.fromEntries(Object.entries(doctors).map(([key, doctor]) => [
      key,
      { name: doctor.name, cv: doctor.cv, cvPdfUrl: doctor.cvPdfUrl }
    ]));
    try {
      await doctorCvService.migrate(defaults);
      await load(doctorKey);
      ue.success("CV migration completed.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "CV migration failed.");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Administration" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "CV Management" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void migrate(), children: "Migrate Existing CVs" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: doctorKey === "arman" ? "default" : "outline", onClick: () => setDoctorKey("arman"), children: "Dr. Arman Kabir" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: doctorKey === "samia" ? "default" : "outline", onClick: () => setDoctorKey("samia"), children: "Dr. Samia Shikder" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "CV Profile" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Doctor name (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: cv.doctor_name_en || "", onChange: (e) => setCv({ ...cv, doctor_name_en: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Doctor name (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: cv.doctor_name_bn || "", onChange: (e) => setCv({ ...cv, doctor_name_bn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Display order" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: cv.display_order || 0, onChange: (e) => setCv({ ...cv, display_order: Number(e.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end gap-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(cv.is_published), onCheckedChange: (checked) => setCv({ ...cv, is_published: checked }) }),
            "Published"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(cv.is_visible), onCheckedChange: (checked) => setCv({ ...cv, is_visible: checked }) }),
            "Visible"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "CV PDF" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "file", accept: "application/pdf", onChange: (e) => {
            var _a;
            return void upload2((_a = e.target.files) == null ? void 0 : _a[0]);
          } }),
          cv.pdf_path && /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "mt-2 block text-sm text-primary underline", href: cv.pdf_path, target: "_blank", rel: "noreferrer", children: "View current PDF" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end gap-2", children: [
          cv.pdf_path && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void removePdf(), children: "Remove PDF" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "destructive", onClick: () => void removeCv(), children: "Delete Entire CV" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EntryList, { title: "Qualifications", entries: cv.qualifications, fields: ["degree", "institution", "year"], onChange: (qualifications) => setCv({ ...cv, qualifications }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EntryList, { title: "Professional Experience", entries: cv.experience, fields: ["title", "institution", "period"], onChange: (experience) => setCv({ ...cv, experience }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EntryList, { title: "Publications", entries: cv.publications, fields: ["text"], onChange: (publications) => setCv({ ...cv, publications }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EntryList, { title: "Awards", entries: cv.awards, fields: ["text"], onChange: (awards) => setCv({ ...cv, awards }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EntryList, { title: "Memberships", entries: cv.memberships, fields: ["text"], onChange: (memberships) => setCv({ ...cv, memberships }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: saving, onClick: () => void save(), children: saving ? "Saving..." : "Save Complete CV" }) })
  ] });
}
export {
  CvManagementPage as default
};
