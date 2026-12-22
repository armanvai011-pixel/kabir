import { h as createLucideIcon, r as reactExports, g as get, s as useEmailAuth, a7 as useQuery, j as jsxRuntimeExports, z as LoaderCircle, B as Button, o as BedDouble, n as Stethoscope, a5 as ClipboardList, I as Input, X, a1 as TriangleAlert, H as ChevronDown, u as ue, a4 as FileText, C as CircleCheck, bC as isConsultantType } from "./index-CyAEZDKu.js";
import { D as DailyProgressNote } from "./DailyProgressNote-B8vaQKxB.js";
import { N as useCreateOrder, O as useCreateObservation, j as getDoctorEmail, P as useCreateClinicalNote, E as useGetVitalsByPatient } from "./useQueries-CLhY7d5f.js";
import { u as useRolePermissions } from "./useRolePermissions-DORgyNsB.js";
import { f as format } from "./format-BdCnpNvu.js";
import { W as Wifi, a as WifiOff } from "./wifi-BCHuAnjr.js";
import { C as ClipboardCheck } from "./clipboard-check-QgQ8xtM0.js";
import { S as Search } from "./search-8IODYrz_.js";
import { P as Printer } from "./printer-B3hGKLU9.js";
import "./textarea-Ci9mmV-4.js";
import "./plus-DdEjV5gR.js";
import "./trash-2--PSn1h_C.js";
import "./SystemicExaminationSection-DEVU3JwF.js";
import "./chevron-left-DibasAHa.js";
import "./pencil-BcK42u_m.js";
import "./heart-CV-erUDx.js";
import "./layers-Dhv5O_7b.js";
import "./droplets-DUKVS5jD.js";
import "./lock-rVsMDt6d.js";
import "./message-circle-CkTPxd5k.js";
import "./pill-fg6aF7hi.js";
import "./send-CZ8Zz1oh.js";
import "./rotate-ccw-Cf8dehRB.js";
import "./appointments-Q5L1FZTm.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ]
];
const Shield = createLucideIcon("shield", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M7 10v12", key: "1qc93n" }],
  [
    "path",
    {
      d: "M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z",
      key: "emmmcr"
    }
  ]
];
const ThumbsUp = createLucideIcon("thumbs-up", __iconNode);
function useOnlineStatus() {
  const [isOnline, setIsOnline] = reactExports.useState(navigator.onLine);
  reactExports.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);
  return isOnline;
}
const wardRoundService = {
  patients: () => get("/ward-round/patients.php")
};
function useWardRoundPatients() {
  const { currentDoctor, isInitializing } = useEmailAuth();
  return useQuery({
    queryKey: ["ward-round", "patients", (currentDoctor == null ? void 0 : currentDoctor.id) ?? null],
    queryFn: wardRoundService.patients,
    enabled: !isInitializing && currentDoctor !== null,
    staleTime: 3e4
  });
}
function getAge(dob) {
  if (!dob) return null;
  return Math.floor(
    (Date.now() - Number(dob / 1000000n)) / (365.25 * 24 * 3600 * 1e3)
  );
}
function daysSince(ts) {
  if (!ts) return 0;
  const ms = typeof ts === "number" ? Number(ts / 1000000n) : new Date(ts).getTime();
  return Math.floor((Date.now() - ms) / (1e3 * 3600 * 24));
}
function getCurrentShift() {
  const h = (/* @__PURE__ */ new Date()).getHours();
  if (h >= 6 && h < 14) return "morning";
  if (h >= 14 && h < 22) return "evening";
  return "night";
}
function loadNoteState(patientId, date) {
  return "none";
}
function saveNoteState(patientId, date, state) {
}
function CompletionBadge({ state }) {
  const config = {
    none: {
      label: "No Note",
      cls: "bg-red-100 text-red-700 border-red-200"
    },
    intern_draft: {
      label: "Intern Draft",
      cls: "bg-yellow-100 text-yellow-700 border-yellow-200"
    },
    mo_reviewed: {
      label: "MO Reviewed",
      cls: "bg-blue-100 text-blue-700 border-blue-200"
    },
    finalized: {
      label: "Finalized",
      cls: "bg-green-100 text-green-700 border-green-200"
    },
    quick_review: {
      label: "Quick Review ✓",
      cls: "bg-green-100 text-green-700 border-green-200"
    }
  }[state];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: `inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border ${config.cls}`,
      children: config.label
    }
  );
}
function VitalEntryForm({
  patientId,
  onSaved,
  onCancel
}) {
  const { currentDoctor } = useEmailAuth();
  const createObs = useCreateObservation();
  const [bp, setBp] = reactExports.useState("");
  const [pulse, setPulse] = reactExports.useState("");
  const [temp, setTemp] = reactExports.useState("");
  const [spo2, setSpo2] = reactExports.useState("");
  const [rr, setRr] = reactExports.useState("");
  const [rbs, setRbs] = reactExports.useState("");
  const bpRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    var _a;
    (_a = bpRef.current) == null ? void 0 : _a.focus();
  }, []);
  const handleSave = async () => {
    const now = BigInt(Date.now()) * 1000000n;
    const base = {
      patientId,
      observationType: "Vital",
      observationDate: now,
      recordedBy: (currentDoctor == null ? void 0 : currentDoctor.email) ?? "local",
      recordedByName: (currentDoctor == null ? void 0 : currentDoctor.name) ?? "Unknown",
      recordedByRole: (currentDoctor == null ? void 0 : currentDoctor.role) ?? "doctor"
    };
    const entries = [
      { code: "BP", value: bp, unit: "mmHg" },
      { code: "Pulse", value: pulse, unit: "beats/min" },
      { code: "Temperature", value: temp, unit: "°F" },
      { code: "SpO2", value: spo2, unit: "%" },
      { code: "RR", value: rr, unit: "breaths/min" },
      { code: "RBS", value: rbs, unit: "mmol/L" }
    ].filter((e) => e.value.trim());
    for (const e of entries) {
      await createObs.mutateAsync({
        ...base,
        code: e.code,
        value: e.value,
        unit: e.unit,
        numericValue: Number.parseFloat(e.value) || void 0
      });
    }
    ue.success("Vitals saved");
    onSaved();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: [
      {
        label: "BP (mmHg)",
        val: bp,
        set: setBp,
        ref: bpRef,
        placeholder: "120/80"
      },
      {
        label: "Pulse",
        val: pulse,
        set: setPulse,
        ref: null,
        placeholder: "72"
      },
      {
        label: "Temp (°F)",
        val: temp,
        set: setTemp,
        ref: null,
        placeholder: "37.0"
      },
      {
        label: "SpO₂ (%)",
        val: spo2,
        set: setSpo2,
        ref: null,
        placeholder: "98"
      },
      { label: "RR", val: rr, set: setRr, ref: null, placeholder: "16" },
      {
        label: "RBS (mmol/L)",
        val: rbs,
        set: setRbs,
        ref: null,
        placeholder: "5.5"
      }
    ].map(({ label, val, set, ref, placeholder }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground font-medium", children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          ref,
          inputMode: "decimal",
          placeholder,
          value: val,
          onChange: (e) => set(e.target.value),
          className: "h-9 text-sm font-mono"
        }
      )
    ] }, label)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          onClick: handleSave,
          disabled: createObs.isPending,
          className: "flex-1",
          "data-ocid": "ward_round.save_vitals.button",
          children: [
            createObs.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 mr-1 animate-spin" }) : null,
            " ",
            "Save Vitals"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onCancel, children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" }) })
    ] })
  ] });
}
function AddDrugForm({
  patientId,
  onSaved,
  onCancel
}) {
  const { currentDoctor } = useEmailAuth();
  const createOrder = useCreateOrder();
  const [name, setName] = reactExports.useState("");
  const [dose, setDose] = reactExports.useState("");
  const handleSave = async () => {
    if (!name.trim()) return;
    await createOrder.mutateAsync({
      patientId,
      orderType: "Medication",
      code: "DRUG",
      description: `${name.trim()} ${dose.trim()}`.trim(),
      orderedAt: BigInt(Date.now()) * 1000000n,
      orderedBy: (currentDoctor == null ? void 0 : currentDoctor.email) ?? "local",
      orderedByName: (currentDoctor == null ? void 0 : currentDoctor.name) ?? "Unknown",
      orderedByRole: (currentDoctor == null ? void 0 : currentDoctor.role) ?? "doctor"
    });
    ue.success(`${name} added`);
    onSaved();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Input,
      {
        autoFocus: true,
        placeholder: "Drug name",
        value: name,
        onChange: (e) => setName(e.target.value),
        className: "text-sm"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Input,
      {
        placeholder: "Dose / Instructions",
        value: dose,
        onChange: (e) => setDose(e.target.value),
        className: "text-sm"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          onClick: handleSave,
          disabled: createOrder.isPending || !name.trim(),
          className: "flex-1",
          "data-ocid": "ward_round.add_drug.button",
          children: "Add Drug"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onCancel, children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" }) })
    ] })
  ] });
}
function OrderTestForm({
  patientId,
  onSaved,
  onCancel
}) {
  const { currentDoctor } = useEmailAuth();
  const createOrder = useCreateOrder();
  const COMMON = [
    "CBC",
    "Blood Glucose (RBS)",
    "Serum Creatinine",
    "Chest X-Ray",
    "ECG",
    "Urine R/E",
    "Blood Culture",
    "LFT"
  ];
  const [selected, setSelected] = reactExports.useState([]);
  const [custom, setCustom] = reactExports.useState("");
  const toggle = (t) => setSelected(
    (prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
  );
  const handleSave = async () => {
    const list = [
      ...selected,
      ...custom.trim() ? custom.split(",").map((s) => s.trim()) : []
    ];
    for (const test of list) {
      await createOrder.mutateAsync({
        patientId,
        orderType: "Investigation",
        code: "LAB",
        description: test,
        orderedAt: BigInt(Date.now()) * 1000000n,
        orderedBy: (currentDoctor == null ? void 0 : currentDoctor.email) ?? "local",
        orderedByName: (currentDoctor == null ? void 0 : currentDoctor.name) ?? "Unknown",
        orderedByRole: (currentDoctor == null ? void 0 : currentDoctor.role) ?? "doctor"
      });
    }
    ue.success(`${list.length} test(s) ordered`);
    onSaved();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: COMMON.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => toggle(t),
        className: `text-xs px-2.5 py-1 rounded-full border transition-colors ${selected.includes(t) ? "bg-purple-600 text-white border-purple-600" : "bg-card border-border hover:bg-muted"}`,
        children: t
      },
      t
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Input,
      {
        placeholder: "Other tests (comma separated)",
        value: custom,
        onChange: (e) => setCustom(e.target.value),
        className: "text-sm"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          onClick: handleSave,
          disabled: createOrder.isPending || selected.length === 0 && !custom.trim(),
          className: "flex-1",
          "data-ocid": "ward_round.order_test.button",
          children: "Order Tests"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onCancel, children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" }) })
    ] })
  ] });
}
function QuickReviewModal({
  patient,
  onSaved,
  onClose
}) {
  const { currentDoctor } = useEmailAuth();
  const createNote = useCreateClinicalNote();
  const [note, setNote] = reactExports.useState("Stable, continue current management");
  const [saving, setSaving] = reactExports.useState(false);
  const today = format(/* @__PURE__ */ new Date(), "yyyy-MM-dd");
  const handleSave = async () => {
    if (!note.trim()) {
      ue.error("Note is required");
      return;
    }
    setSaving(true);
    try {
      await createNote.mutateAsync({
        patientId: patient.id,
        noteType: "SOAP",
        noteSubtype: "quick_review",
        authorId: (currentDoctor == null ? void 0 : currentDoctor.email) ?? "local",
        authorName: (currentDoctor == null ? void 0 : currentDoctor.name) ?? "Unknown",
        authorRole: (currentDoctor == null ? void 0 : currentDoctor.role) ?? "consultant_doctor",
        content: JSON.stringify({
          assessment: note.trim(),
          quickReview: true,
          patient: patient.fullName,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        }),
        isDraft: false,
        createdAt: BigInt(Date.now()) * 1000000n
      });
      saveNoteState(String(patient.id), today, "quick_review");
      ue.success("Quick review saved");
      onSaved();
    } finally {
      setSaving(false);
    }
  };
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click-away
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
        onClick: onClose,
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "bg-background border border-border rounded-2xl shadow-2xl w-full max-w-md",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-4 border-b border-border flex items-center justify-between", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ThumbsUp, { className: "w-5 h-5 text-green-600" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-foreground", children: "Stable — No Change" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onClose, children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5 text-muted-foreground" }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm text-green-800", children: [
                  "Patient: ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: patient.fullName }),
                  " — Bed ",
                  patient.bedNumber ?? "—"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground mb-1.5", children: "Brief Note (required)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "textarea",
                    {
                      value: note,
                      onChange: (e) => setNote(e.target.value),
                      rows: 3,
                      placeholder: "Stable, continue current management",
                      className: "w-full border border-input rounded-lg px-3 py-2 text-sm bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/30",
                      "data-ocid": "ward_round.quick_review.textarea",
                      autoFocus: true
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Button,
                    {
                      onClick: handleSave,
                      disabled: saving || !note.trim(),
                      className: "flex-1 bg-green-600 hover:bg-green-700",
                      "data-ocid": "ward_round.quick_review.save_button",
                      children: [
                        saving ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 mr-2" }),
                        "Log Review"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      variant: "outline",
                      onClick: onClose,
                      "data-ocid": "ward_round.quick_review.cancel_button",
                      children: "Cancel"
                    }
                  )
                ] })
              ] })
            ]
          }
        )
      }
    )
  );
}
function loadChecklist(date) {
  return {};
}
function PreRoundChecklist({
  patients,
  onClose
}) {
  format(/* @__PURE__ */ new Date(), "yyyy-MM-dd");
  const [checklist, setChecklist] = reactExports.useState(
    () => loadChecklist()
  );
  const [expandedPatient, setExpandedPatient] = reactExports.useState(null);
  const updateItem = (pid, field, value) => {
    setChecklist((prev) => {
      const entry = prev[pid] ?? {
        vitals: false,
        iv: false,
        investigations: false,
        comfortable: false
      };
      const next = { ...prev, [pid]: { ...entry, [field]: value } };
      return next;
    });
  };
  const shift = getCurrentShift();
  const shiftLabel = shift === "morning" ? "Morning (6AM–2PM)" : shift === "evening" ? "Evening (2PM–10PM)" : "Night (10PM–6AM)";
  const readyCount = patients.filter((p) => {
    const e = checklist[String(p.id)];
    return (e == null ? void 0 : e.vitals) && (e == null ? void 0 : e.iv) && (e == null ? void 0 : e.investigations) && (e == null ? void 0 : e.comfortable);
  }).length;
  const LABELS = [
    { field: "vitals", label: "Vitals done", color: "text-teal-700" },
    { field: "iv", label: "IV verified", color: "text-blue-700" },
    {
      field: "investigations",
      label: "Investigations tracked",
      color: "text-purple-700"
    },
    {
      field: "comfortable",
      label: "Patient comfortable",
      color: "text-green-700"
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "bg-card border border-border rounded-xl overflow-hidden",
      "data-ocid": "ward_round.checklist.panel",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-primary/10 border-b border-border px-4 py-3 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardCheck, { className: "w-4 h-4 text-primary" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold text-sm", children: [
              "Pre-Round Checklist — ",
              shiftLabel,
              " —",
              " ",
              format(/* @__PURE__ */ new Date(), "dd MMM yyyy")
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: `text-xs font-bold px-2 py-0.5 rounded-full ${readyCount === patients.length ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`,
                children: [
                  readyCount,
                  "/",
                  patients.length,
                  " ready"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                "data-ocid": "ward_round.checklist.close_button",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4 text-muted-foreground" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-muted/40 border-b border-border", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left px-4 py-2.5 text-xs font-semibold", children: "Patient" }),
            LABELS.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "th",
              {
                className: `text-center px-3 py-2.5 text-xs font-semibold ${l.color}`,
                children: l.label
              },
              l.field
            )),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-center px-3 py-2.5 text-xs font-semibold text-muted-foreground", children: "Status" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: patients.map((p) => {
            const entry = checklist[String(p.id)] ?? {
              vitals: false,
              iv: false,
              investigations: false,
              comfortable: false
            };
            const allDone = entry.vitals && entry.iv && entry.investigations && entry.comfortable;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "tr",
              {
                className: `border-b border-border ${allDone ? "bg-green-50/40" : ""}`,
                "data-ocid": "ward_round.checklist.row",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-sm", children: p.fullName }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                      "Bed ",
                      p.bedNumber ?? "—",
                      " · ",
                      p.department ?? "General"
                    ] }),
                    !entry.vitals && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => setExpandedPatient(
                          expandedPatient === String(p.id) ? null : String(p.id)
                        ),
                        className: "text-xs text-red-600 mt-1 flex items-center gap-1 hover:text-red-800",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-3 h-3" }),
                          " Vitals missing — Enter now",
                          /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: "w-3 h-3" })
                        ]
                      }
                    ),
                    expandedPatient === String(p.id) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 p-2 bg-muted/50 rounded-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      VitalEntryForm,
                      {
                        patientId: p.id,
                        onSaved: () => {
                          updateItem(String(p.id), "vitals", true);
                          setExpandedPatient(null);
                        },
                        onCancel: () => setExpandedPatient(null)
                      }
                    ) })
                  ] }) }),
                  LABELS.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "text-center px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "checkbox",
                      checked: entry[l.field],
                      onChange: (e) => updateItem(String(p.id), l.field, e.target.checked),
                      className: "w-4 h-4 accent-teal-600 cursor-pointer",
                      "data-ocid": `ward_round.checklist.${l.field}`,
                      "aria-label": `${l.label} for ${p.fullName}`
                    }
                  ) }, l.field)),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "text-center px-3 py-2.5", children: allDone ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full", children: "✓ Ready" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full", children: "Pending" }) })
                ]
              },
              String(p.id)
            );
          }) })
        ] }) })
      ]
    }
  );
}
function RoundSummaryModal({
  patients,
  noteStates,
  doctorName,
  onClose
}) {
  const today = format(/* @__PURE__ */ new Date(), "dd MMM yyyy, HH:mm");
  format(/* @__PURE__ */ new Date(), "yyyy-MM-dd");
  const checklist = loadChecklist();
  const finalized = patients.filter(
    (p) => ["finalized", "quick_review"].includes(noteStates[String(p.id)] ?? "none")
  );
  const inProgress = patients.filter(
    (p) => ["intern_draft", "mo_reviewed"].includes(
      noteStates[String(p.id)] ?? "none"
    )
  );
  const pending = patients.filter(
    (p) => (noteStates[String(p.id)] ?? "none") === "none"
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
      "data-ocid": "ward_round.round_summary.dialog",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-background border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-border", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold text-base flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { className: "w-5 h-5 text-primary" }),
              " Ward Round Summary"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mt-0.5", children: [
              today,
              " — Dr. ",
              doctorName
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Button,
              {
                size: "sm",
                variant: "outline",
                onClick: () => window.print(),
                "data-ocid": "ward_round.round_summary.print_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Printer, { className: "w-3.5 h-3.5 mr-1" }),
                  " Print"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                size: "sm",
                variant: "ghost",
                onClick: onClose,
                "data-ocid": "ward_round.round_summary.close_button",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-3 px-5 py-3 border-b border-border", children: [
          {
            label: "Total",
            value: patients.length,
            cls: "bg-primary/5 text-primary"
          },
          {
            label: "Finalized",
            value: finalized.length,
            cls: "bg-green-50 text-green-700"
          },
          {
            label: "In Progress",
            value: inProgress.length,
            cls: "bg-blue-50 text-blue-700"
          },
          {
            label: "Pending",
            value: pending.length,
            cls: "bg-amber-50 text-amber-700"
          }
        ].map(({ label, value, cls }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `text-center rounded-lg py-2 ${cls}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-bold", children: value }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: label })
        ] }, label)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto px-5 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm border-collapse", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "bg-muted/40 text-xs", children: ["Patient", "Bed", "Note Status", "Checklist"].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "th",
            {
              className: "text-left px-3 py-2.5 font-semibold border border-border",
              children: h
            },
            h
          )) }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: patients.map((p, i) => {
            const state = noteStates[String(p.id)] ?? "none";
            const cl = checklist[String(p.id)];
            const clScore = cl ? [
              cl.vitals,
              cl.iv,
              cl.investigations,
              cl.comfortable
            ].filter(Boolean).length : 0;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "tr",
              {
                className: `border border-border ${i % 2 === 0 ? "bg-background" : "bg-muted/20"}`,
                "data-ocid": `ward_round.round_summary.row.${i + 1}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-2.5 border border-border", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-sm", children: p.fullName }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: p.department ?? "General" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "text-center px-3 py-2.5 border border-border font-mono text-sm", children: p.bedNumber ?? "—" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-2.5 border border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CompletionBadge, { state }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "text-center px-3 py-2.5 border border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `text-xs font-semibold px-1.5 py-0.5 rounded-full ${clScore === 4 ? "bg-green-100 text-green-700" : "bg-amber-50 text-amber-700"}`,
                      children: [
                        clScore,
                        "/4"
                      ]
                    }
                  ) })
                ]
              },
              String(p.id)
            );
          }) })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3 border-t border-border text-xs text-muted-foreground", children: [
          "Ward Round Summary · Dr. Arman Kabir's Care ·",
          " ",
          format(/* @__PURE__ */ new Date(), "dd MMM yyyy HH:mm")
        ] })
      ] })
    }
  );
}
function NursePatientCard({
  patient,
  onVitalsSaved
}) {
  const [showVitals, setShowVitals] = reactExports.useState(false);
  const [nurseNote, setNurseNote] = reactExports.useState({
    observation: "",
    intervention: "",
    response: ""
  });
  const createClinicalNote = useCreateClinicalNote();
  const age = getAge(patient.dateOfBirth);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "bg-card border border-border rounded-xl overflow-hidden",
      "data-ocid": "ward_round.nurse_card",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-rose-50 border-b border-rose-100 px-4 py-3 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-foreground text-sm", children: patient.fullName }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              "Bed ",
              patient.bedNumber ?? "—",
              " · ",
              age !== null ? `${age}y` : "",
              " ·",
              " ",
              patient.gender
            ] })
          ] }),
          patient.allergies.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-semibold", children: "⚠ Allergy" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-teal-700", children: "📊 Vitals" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowVitals(!showVitals),
                  className: "text-xs text-teal-600 hover:text-teal-800 underline",
                  children: showVitals ? "Hide" : "Enter Vitals"
                }
              )
            ] }),
            showVitals && /* @__PURE__ */ jsxRuntimeExports.jsx(
              VitalEntryForm,
              {
                patientId: patient.id,
                onSaved: () => {
                  setShowVitals(false);
                  onVitalsSaved();
                },
                onCancel: () => setShowVitals(false)
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-rose-700", children: "📋 Nursing Notes (O/I/R)" }),
            [
              {
                key: "observation",
                label: "Observation",
                placeholder: "What did you observe?"
              },
              {
                key: "intervention",
                label: "Intervention",
                placeholder: "What action was taken?"
              },
              {
                key: "response",
                label: "Response",
                placeholder: "Patient's response?"
              }
            ].map(({ key, label, placeholder }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-muted-foreground mb-0.5", children: label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "textarea",
                {
                  value: nurseNote[key],
                  onChange: (e) => setNurseNote((prev) => ({ ...prev, [key]: e.target.value })),
                  placeholder,
                  rows: 2,
                  className: "w-full border border-input rounded-lg px-2.5 py-1.5 text-xs bg-background resize-none focus:outline-none focus:ring-1 focus:ring-rose-300",
                  "data-ocid": `ward_round.nurse.${key}_input`
                }
              )
            ] }, key)),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                size: "sm",
                className: "w-full bg-rose-600 hover:bg-rose-700 text-xs",
                onClick: async () => {
                  if (!nurseNote.observation.trim()) {
                    ue.error("Observation is required");
                    return;
                  }
                  try {
                    await createClinicalNote.mutateAsync({
                      patientId: Number(patient.id),
                      noteData: {
                        note_type: "nursing",
                        subjective: nurseNote.observation,
                        objective: nurseNote.intervention,
                        assessment: null,
                        plan: nurseNote.response
                      }
                    });
                    setNurseNote({ observation: "", intervention: "", response: "" });
                    ue.success("Nursing note saved");
                  } catch (error) {
                    ue.error(error instanceof Error ? error.message : "Could not save nursing note.");
                  }
                },
                "data-ocid": "ward_round.nurse.save_note_button",
                children: "Save Nursing Note"
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function SoapNoteDrawer({
  patient,
  role,
  doctorEmail,
  authorName,
  onNoteStateChange,
  onClose
}) {
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop dismiss
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "fixed inset-0 z-40 bg-black/60 flex flex-col",
        onClick: onClose,
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "bg-background flex-1 overflow-y-auto mt-16 rounded-t-2xl",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sticky top-0 bg-card border-b border-border px-4 py-3 flex items-center justify-between", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-4 h-4 text-primary" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-sm", children: [
                    "SOAP Note — ",
                    patient.fullName
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
                    "Bed ",
                    patient.bedNumber ?? "—"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    "data-ocid": "ward_round.soap_drawer.close_button",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5 text-muted-foreground" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                DailyProgressNote,
                {
                  patientId: String(patient.id),
                  doctorEmail,
                  authorName,
                  viewerRole: role,
                  latestVitals: null,
                  prescriptions: [],
                  admissionDate: patient.admittedOn ?? patient.admissionDate,
                  onNoteStateChange
                }
              ) })
            ]
          }
        )
      }
    )
  );
}
function WardPatientCard({
  patient,
  noteState,
  index,
  role,
  vitalAlerts,
  alerts,
  onViewNote,
  onQuickReview
}) {
  const age = getAge(patient.dateOfBirth);
  const dayCount = daysSince(
    patient.admittedOn ?? patient.admissionDate ?? patient.createdAt
  );
  const hasCritical = vitalAlerts.some((a) => a.severity === "critical") || alerts.some((a) => a.severity === "Critical" && !a.isAcknowledged);
  const isConsultant = isConsultantType(role) || role === "admin" || role === "registrar";
  const { data: patientVitals = [] } = useGetVitalsByPatient(Number(patient.id));
  const latestVital = patientVitals[0];
  const vitals = {
    bp: (latestVital == null ? void 0 : latestVital.blood_pressure_systolic) && (latestVital == null ? void 0 : latestVital.blood_pressure_diastolic) ? `${latestVital.blood_pressure_systolic}/${latestVital.blood_pressure_diastolic}` : "",
    pulse: (latestVital == null ? void 0 : latestVital.pulse) ? String(latestVital.pulse) : "",
    spo2: (latestVital == null ? void 0 : latestVital.oxygen_saturation) ? String(latestVital.oxygen_saturation) : "",
    temp: (latestVital == null ? void 0 : latestVital.temperature) ? String(latestVital.temperature) : ""
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `bg-card border rounded-xl overflow-hidden transition-shadow hover:shadow-md ${hasCritical ? "border-red-400" : noteState === "finalized" || noteState === "quick_review" ? "border-green-300" : "border-border"}`,
      "data-ocid": `ward_round.patient_card.item.${index + 1}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `px-4 py-3 flex items-start justify-between gap-2 ${hasCritical ? "bg-red-50" : "bg-muted/30"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-foreground text-sm truncate", children: patient.fullName }),
                  patient.nameBn && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: patient.nameBn }),
                  hasCritical && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded-full font-bold animate-pulse", children: "🚨 CRITICAL" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(BedDouble, { className: "w-3 h-3" }),
                    " Bed ",
                    patient.bedNumber ?? "—"
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: patient.department ?? patient.ward ?? "General Ward" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    "Day ",
                    dayCount > 0 ? dayCount : 1,
                    " of admission"
                  ] }),
                  age !== null && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    age,
                    "y · ",
                    patient.gender
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(CompletionBadge, { state: noteState })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-2 bg-card border-b border-border/50 flex gap-3 flex-wrap", children: [
          {
            label: "BP",
            value: vitals.bp,
            alert: vitalAlerts.find((a) => a.field === "BP")
          },
          {
            label: "Pulse",
            value: vitals.pulse,
            alert: vitalAlerts.find((a) => a.field === "Pulse")
          },
          {
            label: "SpO₂",
            value: vitals.spo2,
            alert: vitalAlerts.find((a) => a.field === "SpO2")
          },
          { label: "Temp", value: vitals.temp, alert: null }
        ].map(({ label, value, alert }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground", children: [
            label,
            ":"
          ] }),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: `font-semibold ${alert ? "text-red-600" : "text-foreground"}`,
              children: value || "—"
            }
          )
        ] }, label)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 py-2 flex gap-2 flex-wrap", children: [
          patient.allergies.slice(0, 3).map((a) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: "text-[10px] bg-red-100 text-red-700 border border-red-200 px-1.5 py-0.5 rounded-full font-semibold",
              children: [
                "⚠ ",
                a
              ]
            },
            a
          )),
          vitalAlerts.slice(0, 2).map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: `text-[10px] px-1.5 py-0.5 rounded-full font-semibold border ${a.severity === "critical" ? "bg-red-100 text-red-700 border-red-200" : "bg-amber-100 text-amber-700 border-amber-200"}`,
              children: a.message
            },
            a.field
          ))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 py-3 bg-muted/20 flex items-center gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              size: "sm",
              onClick: onViewNote,
              className: "gap-1.5 flex-1 min-w-0",
              "data-ocid": `ward_round.view_note.button.${index + 1}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-3.5 h-3.5" }),
                " View / Write Note"
              ]
            }
          ),
          isConsultant && (noteState === "none" || noteState === "mo_reviewed") && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              size: "sm",
              variant: "outline",
              onClick: onQuickReview,
              className: "gap-1.5 border-green-300 text-green-700 hover:bg-green-50",
              "data-ocid": `ward_round.stable_button.${index + 1}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ThumbsUp, { className: "w-3.5 h-3.5" }),
                " Stable"
              ]
            }
          )
        ] })
      ]
    }
  );
}
function WardRound() {
  const { currentDoctor } = useEmailAuth();
  const permissions = useRolePermissions();
  const isOnline = useOnlineStatus();
  const role = (currentDoctor == null ? void 0 : currentDoctor.role) ?? "staff";
  const doctorEmail = getDoctorEmail();
  const isNurse = role === "nurse";
  const today = format(/* @__PURE__ */ new Date(), "yyyy-MM-dd");
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [filter, setFilter] = reactExports.useState("all");
  const [showChecklist, setShowChecklist] = reactExports.useState(false);
  const [showRoundSummary, setShowRoundSummary] = reactExports.useState(false);
  const [noteStates, setNoteStates] = reactExports.useState({});
  const [openNotePatient, setOpenNotePatient] = reactExports.useState(null);
  const [quickReviewPatient, setQuickReviewPatient] = reactExports.useState(
    null
  );
  const wardRoundPatients = useWardRoundPatients();
  const allPatients = reactExports.useMemo(() => {
    var _a;
    return (((_a = wardRoundPatients.data) == null ? void 0 : _a.patients) ?? []).map((row) => ({
      id: row.patient_id,
      fullName: row.full_name,
      nameBn: row.name_bn ?? void 0,
      dateOfBirth: row.date_of_birth ?? void 0,
      gender: row.gender,
      registerNumber: row.register_number ?? void 0,
      bloodGroup: row.blood_group ?? void 0,
      allergies: row.allergies,
      chronicConditions: row.chronic_conditions,
      isAdmitted: true,
      patientType: "admitted",
      status: "Admitted",
      bedNumber: row.bed_number ?? void 0,
      ward: row.ward ?? void 0,
      department: row.department ?? void 0,
      admittedOn: row.admission_date,
      consultantAssignment: row.admitting_doctor_name ?? void 0
    }));
  }, [wardRoundPatients.data]);
  reactExports.useEffect(() => {
    const states = {};
    for (const p of allPatients) {
      states[String(p.id)] = loadNoteState(String(p.id));
    }
    setNoteStates(states);
  }, [allPatients, today]);
  const vitalAlertsMap = reactExports.useMemo(() => {
    const map = {};
    for (const p of allPatients) {
      map[String(p.id)] = [];
    }
    return map;
  }, [allPatients]);
  const filteredPatients = reactExports.useMemo(() => {
    let list = allPatients;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) => p.fullName.toLowerCase().includes(q) || (p.bedNumber ?? "").toLowerCase().includes(q)
      );
    }
    switch (filter) {
      case "pending":
        return list.filter((p) => {
          const s = noteStates[String(p.id)] ?? "none";
          return s === "none" || s === "intern_draft" || s === "mo_reviewed";
        });
      case "finalized":
        return list.filter((p) => {
          const s = noteStates[String(p.id)] ?? "none";
          return s === "finalized" || s === "quick_review";
        });
      case "critical":
        return list.filter(
          (p) => (vitalAlertsMap[String(p.id)] ?? []).some(
            (a) => a.severity === "critical"
          )
        );
      default:
        return list;
    }
  }, [allPatients, searchQuery, filter, noteStates, vitalAlertsMap]);
  const updateNoteState = reactExports.useCallback(
    (patientId, state) => {
      setNoteStates((prev) => ({ ...prev, [patientId]: state }));
    },
    [today]
  );
  const pendingCount = allPatients.filter((p) => {
    const s = noteStates[String(p.id)] ?? "none";
    return s === "none" || s === "intern_draft" || s === "mo_reviewed";
  }).length;
  const FILTERS = [
    { key: "all", label: `All (${allPatients.length})`, color: "" },
    {
      key: "pending",
      label: `Pending Review (${pendingCount})`,
      color: "text-amber-700"
    },
    { key: "finalized", label: "Finalized", color: "text-green-700" },
    { key: "critical", label: "Critical Alert", color: "text-red-700" }
  ];
  if (wardRoundPatients.isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-h-64 items-center justify-center p-6", role: "status", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "mr-2 size-5 animate-spin" }),
      "Loading admitted patients…"
    ] });
  }
  if (wardRoundPatients.isError) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-xl p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-destructive/30 p-4 text-sm", children: [
      "Unable to load active admissions. No clinical data is shown.",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          type: "button",
          variant: "outline",
          size: "sm",
          className: "ml-3",
          onClick: () => void wardRoundPatients.refetch(),
          children: "Retry"
        }
      )
    ] }) });
  }
  if (allPatients.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "max-w-2xl mx-auto p-6 mt-12 text-center",
        "data-ocid": "ward_round.empty_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BedDouble, { className: "w-8 h-8 text-muted-foreground" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold mb-2", children: "No Admitted Patients" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm", children: "Ward Round shows admitted patients only. Mark patients as admitted in their profile." })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col min-h-0 bg-background",
      "data-ocid": "ward_round.page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border-b border-border px-4 py-3 flex flex-col gap-2 flex-shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "w-5 h-5 text-primary" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-bold text-foreground text-base leading-tight", children: "Ward Round" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                  allPatients.length,
                  " admitted · ",
                  pendingCount,
                  " pending finalization · ",
                  format(/* @__PURE__ */ new Date(), "EEEE, dd MMM yyyy")
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: `flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${isOnline ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`,
                  "data-ocid": "ward_round.sync_status",
                  children: [
                    isOnline ? /* @__PURE__ */ jsxRuntimeExports.jsx(Wifi, { className: "w-3 h-3" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(WifiOff, { className: "w-3 h-3" }),
                    isOnline ? "Online" : "Offline"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  size: "sm",
                  variant: "outline",
                  className: "gap-1.5 text-xs hidden sm:flex",
                  onClick: () => setShowChecklist(!showChecklist),
                  "data-ocid": "ward_round.checklist.button",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardCheck, { className: "w-3.5 h-3.5" }),
                    " Checklist"
                  ]
                }
              ),
              (permissions.canFinalizeClinicalNote || permissions.canApproveInternNotes) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  size: "sm",
                  variant: "outline",
                  className: "gap-1.5 text-xs hidden sm:flex",
                  onClick: () => setShowRoundSummary(true),
                  "data-ocid": "ward_round.end_round.button",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { className: "w-3.5 h-3.5" }),
                    " End Round"
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 items-center flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-[180px] relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  placeholder: "Search patient or bed...",
                  value: searchQuery,
                  onChange: (e) => setSearchQuery(e.target.value),
                  className: "pl-8 h-8 text-xs",
                  "data-ocid": "ward_round.search_input"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "flex gap-1 flex-wrap",
                "data-ocid": "ward_round.filter.tab",
                children: FILTERS.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setFilter(f.key),
                    className: `text-xs px-3 py-1.5 rounded-lg border transition-colors ${filter === f.key ? "bg-primary text-primary-foreground border-primary" : `bg-card border-border hover:bg-muted ${f.color}`}`,
                    "data-ocid": `ward_round.filter.${f.key}`,
                    children: f.label
                  },
                  f.key
                ))
              }
            )
          ] })
        ] }),
        showChecklist && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pt-3 pb-0 flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          PreRoundChecklist,
          {
            patients: allPatients,
            onClose: () => setShowChecklist(false)
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto p-4", children: isNurse ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4" }),
            " Nurse View — Vitals & Nursing Notes"
          ] }),
          filteredPatients.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            NursePatientCard,
            {
              patient: p,
              onVitalsSaved: () => updateNoteState(
                String(p.id),
                noteStates[String(p.id)] ?? "none"
              )
            },
            String(p.id)
          ))
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: filteredPatients.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "text-center py-12 text-muted-foreground",
            "data-ocid": "ward_round.filtered_empty_state",
            children: "No patients match the current filter."
          }
        ) : filteredPatients.map((p, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          WardPatientCard,
          {
            patient: p,
            noteState: noteStates[String(p.id)] ?? "none",
            index: i,
            role,
            vitalAlerts: vitalAlertsMap[String(p.id)] ?? [],
            alerts: [],
            onViewNote: () => setOpenNotePatient(p),
            onQuickReview: () => setQuickReviewPatient(p)
          },
          String(p.id)
        )) }) }),
        openNotePatient && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SoapNoteDrawer,
          {
            patient: openNotePatient,
            role,
            doctorEmail,
            authorName: (currentDoctor == null ? void 0 : currentDoctor.name) ?? "Unknown",
            onNoteStateChange: (state) => updateNoteState(String(openNotePatient.id), state),
            onClose: () => setOpenNotePatient(null)
          }
        ),
        quickReviewPatient && /* @__PURE__ */ jsxRuntimeExports.jsx(
          QuickReviewModal,
          {
            patient: quickReviewPatient,
            onSaved: () => {
              updateNoteState(String(quickReviewPatient.id), "quick_review");
              setQuickReviewPatient(null);
            },
            onClose: () => setQuickReviewPatient(null)
          }
        ),
        showRoundSummary && /* @__PURE__ */ jsxRuntimeExports.jsx(
          RoundSummaryModal,
          {
            patients: allPatients,
            noteStates,
            doctorName: (currentDoctor == null ? void 0 : currentDoctor.name) ?? "Unknown",
            onClose: () => setShowRoundSummary(false)
          }
        )
      ]
    }
  );
}
export {
  AddDrugForm,
  OrderTestForm,
  PreRoundChecklist,
  RoundSummaryModal,
  VitalEntryForm,
  WardRound as default,
  saveNoteState
};
