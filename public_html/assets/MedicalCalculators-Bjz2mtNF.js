import { ag as useLanguage, r as reactExports, j as jsxRuntimeExports, ad as Calculator, a1 as TriangleAlert, L as Label, I as Input, B as Button, a6 as FlaskConical, n as Stethoscope, O as Card, P as CardHeader, e as Badge, av as CardDescription, Q as CardContent, D as Dialog, t as DialogContent, v as DialogHeader, w as DialogTitle, ae as DialogDescription, x as DialogFooter } from "./index-rsghUGzj.js";
import { A as Alert, b as AlertTitle, a as AlertDescription } from "./alert-C7Z_nJPz.js";
import { m as medicalCalculators, v as validateCalculatorInputs } from "./medicalCalculatorCatalog-BTuekqI4.js";
import { S as Search } from "./search-BGFIAAFW.js";
import { S as Sparkles } from "./sparkles-Dn9FgHgg.js";
import { H as HeartPulse } from "./heart-pulse-BPRahAoH.js";
import { E as ExternalLink } from "./external-link-DFCemdqF.js";
const categories = [
  "All Calculators",
  "Patient Calculators",
  "Clinical Calculators",
  "Additional Health Tools",
  "Coming Soon"
];
const categoryIcons = {
  "Patient Calculators": HeartPulse,
  "Clinical Calculators": Stethoscope,
  "Additional Health Tools": FlaskConical,
  "Coming Soon": Sparkles
};
function categoryColor(category) {
  if (category === "Clinical Calculators") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  if (category === "Coming Soon") {
    return "border-muted bg-muted text-muted-foreground";
  }
  return "border-primary/20 bg-primary/5 text-primary";
}
function formatReviewedDate(value, language) {
  return (/* @__PURE__ */ new Date(`${value}T00:00:00Z`)).toLocaleDateString(
    language === "bn" ? "bn-BD" : "en",
    { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }
  );
}
function MedicalCalculatorsPage() {
  var _a;
  const { language } = useLanguage();
  const [query, setQuery] = reactExports.useState("");
  const [category, setCategory] = reactExports.useState("All Calculators");
  const [selectedId, setSelectedId] = reactExports.useState(null);
  const [values, setValues] = reactExports.useState({});
  const [calculationError, setCalculationError] = reactExports.useState(null);
  const [result, setResult] = reactExports.useState(null);
  const selected = medicalCalculators.find(
    (calculator) => calculator.id === selectedId
  );
  const visibleCalculators = reactExports.useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return medicalCalculators.filter((calculator) => {
      const matchesCategory = category === "All Calculators" || calculator.category === category;
      const searchText = [
        calculator.title,
        calculator.description,
        calculator.formula,
        calculator.category
      ].join(" ").toLocaleLowerCase();
      return matchesCategory && (!normalizedQuery || searchText.includes(normalizedQuery));
    });
  }, [category, query]);
  const closeCalculator = (open) => {
    if (open) return;
    setSelectedId(null);
    setValues({});
    setCalculationError(null);
    setResult(null);
  };
  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setCalculationError(null);
    setResult(null);
  };
  const calculate = () => {
    if (!(selected == null ? void 0 : selected.calculate)) return;
    const validationMessage = validateCalculatorInputs(selected, values);
    if (validationMessage) {
      setCalculationError(validationMessage);
      setResult(null);
      return;
    }
    try {
      setResult(selected.calculate(values));
      setCalculationError(null);
    } catch (error) {
      if (error instanceof RangeError) {
        setCalculationError(error.message);
        setResult(null);
        return;
      }
      throw error;
    }
  };
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "min-h-full bg-background px-4 py-8 sm:px-6 sm:py-10", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Calculator, { className: "size-5", "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Health Tools" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold tracking-tight sm:text-3xl", children: "Medical Calculators" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-3xl text-sm leading-6 text-muted-foreground", children: "Educational estimates only. Confirm all results with a qualified healthcare professional and the relevant local guidance." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Important clinical notice" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: "Clinical calculators require clinician review and must not be used alone to diagnose, triage, or determine treatment. Calculations run in this browser; entered values are not saved." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "section",
        {
          "aria-label": "Search and filter medical calculators",
          className: "space-y-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "sr-only", htmlFor: "calculator-search", children: "Search calculator" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative max-w-xl", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Search,
                {
                  className: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "calculator-search",
                  type: "search",
                  value: query,
                  onChange: (event) => setQuery(event.target.value),
                  placeholder: "Search calculators",
                  className: "pl-9"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "flex gap-2 overflow-x-auto pb-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: "sr-only", children: "Calculator categories" }),
              categories.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: category === item ? "default" : "outline",
                  onClick: () => setCategory(item),
                  "aria-pressed": category === item,
                  className: "shrink-0",
                  children: item
                },
                item
              ))
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", "aria-live": "polite", children: [
        visibleCalculators.length,
        " calculators"
      ] }),
      visibleCalculators.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "section",
        {
          "aria-label": "Medical calculator directory",
          className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
          children: visibleCalculators.map((calculator) => {
            const Icon = categoryIcons[calculator.category];
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "flex min-w-0 flex-col", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "space-y-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "size-5", "aria-hidden": "true" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Badge,
                    {
                      variant: "outline",
                      className: categoryColor(calculator.category),
                      children: calculator.category
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold leading-none", children: calculator.title }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CardDescription, { className: "leading-5", children: calculator.description })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "mt-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  className: "w-full",
                  variant: calculator.planned ? "outline" : "default",
                  disabled: calculator.planned,
                  onClick: () => setSelectedId(calculator.id),
                  children: calculator.planned ? "Coming soon" : "Open calculator"
                }
              ) })
            ] }, calculator.id);
          })
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "py-10 text-center text-sm text-muted-foreground", children: "No calculators match your search." }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: Boolean(selected), onOpenChange: closeCalculator, children: selected && /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-h-[90vh] max-w-2xl overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { className: "pr-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Badge,
          {
            variant: "outline",
            className: categoryColor(selected.category),
            children: selected.category
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: selected.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: selected.description })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border bg-muted/40 p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Formula" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 break-words text-sm", children: selected.formula }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
            "Formula version: ",
            selected.formulaVersion
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: selected.fields.map((field) => {
          var _a2;
          const inputId = `${selected.id}-${field.key}`;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: inputId, children: [
              field.label,
              field.unit && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-1 font-normal text-muted-foreground", children: [
                "(",
                field.unit,
                ")"
              ] })
            ] }),
            field.type === "select" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                id: inputId,
                value: values[field.key] ?? "",
                onChange: (event) => updateValue(field.key, event.target.value),
                className: "h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Select" }),
                  (_a2 = field.options) == null ? void 0 : _a2.map((option) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: option.value, children: option.label }, option.value))
                ]
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: inputId,
                type: field.type,
                inputMode: field.type === "number" ? "decimal" : void 0,
                min: field.min,
                max: field.type === "date" ? today : field.max,
                step: field.step,
                value: values[field.key] ?? "",
                onChange: (event) => updateValue(field.key, event.target.value)
              }
            )
          ] }, field.key);
        }) }),
        calculationError && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { variant: "destructive", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Check the entered values" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: calculationError })
        ] }),
        result && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "section",
          {
            className: "space-y-2 rounded-lg border border-primary/20 bg-primary/5 p-4",
            "aria-live": "polite",
            "aria-label": "Calculation result",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Result" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "break-words text-2xl font-bold text-primary", children: [
                result.value,
                " ",
                result.unit && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-base font-medium", children: result.unit })
              ] }),
              result.interpretation && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm leading-5", children: result.interpretation }),
              (_a = result.details) == null ? void 0 : _a.map((detail) => /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: detail }, detail))
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Alert,
          {
            variant: selected.category === "Clinical Calculators" ? "destructive" : "default",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { "aria-hidden": "true" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(AlertTitle, { children: "Limitations and safety" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDescription, { children: selected.warning })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-semibold", children: "Reference sources" }),
          selected.sources.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1.5", children: selected.sources.map((source) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "a",
            {
              href: source.url,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "inline-flex items-start gap-1.5 text-sm text-primary underline-offset-4 hover:underline",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: source.label }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  ExternalLink,
                  {
                    className: "mt-0.5 size-3.5 shrink-0",
                    "aria-hidden": "true"
                  }
                )
              ]
            }
          ) }, source.url)) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Source selection and clinical review are pending." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "References last checked:",
            " ",
            formatReviewedDate(selected.lastReviewed, language),
            ".",
            selected.category === "Clinical Calculators" && " Clinician validation remains required."
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2 sm:gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            type: "button",
            variant: "outline",
            onClick: () => {
              setValues({});
              setCalculationError(null);
              setResult(null);
            },
            children: "Reset"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", onClick: calculate, children: "Calculate" })
      ] })
    ] }) })
  ] });
}
export {
  MedicalCalculatorsPage as default
};
