import { h as createLucideIcon, r as reactExports, j as jsxRuntimeExports, B as Button, D as Dialog, t as DialogContent, v as DialogHeader, w as DialogTitle, n as Stethoscope, i as CalendarDays, A as ShieldCheck, ay as Settings, az as Sheet, aA as SheetContent, aB as SheetHeader, aC as SheetTitle, T as Tabs, k as TabsList, l as TabsTrigger, q as TabsContent, aD as Megaphone, u as ue, aE as heroService, L as Label, I as Input, X, aF as authService, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, R as RefreshCw, e as Badge, an as useQueryClient, a7 as useQuery, ao as landingService, ag as useLanguage, m as motion } from "./index-BC_tv6R8.js";
import { P as Pencil, C as ChevronRight } from "./pencil-CKzNCA9j.js";
import { C as ChevronLeft } from "./chevron-left-B27NzxmM.js";
import { H as HeartPulse } from "./heart-pulse-DljBXQ06.js";
import { P as Phone } from "./phone-CyqOn3cL.js";
import { P as Plus } from "./plus-CVedOPij.js";
import { T as Textarea } from "./textarea-CopLPqzr.js";
import { R as RotateCcw } from "./rotate-ccw-Cv9zX80A.js";
import { C as CirclePlus } from "./circle-plus-ByA4B-Ra.js";
import { A as Alert, a as AlertDescription } from "./alert-C9hGOY7D.js";
import { l as learningVideoService, V as Video } from "./learningVideos-BDzQUTGV.js";
import { T as Trash2 } from "./trash-2-DB2WslGr.js";
import { t as testimonialService, S as Star } from "./testimonials-DVAPSHjv.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M8 12h8", key: "1wcyev" }]
];
const CircleMinus = createLucideIcon("circle-minus", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
];
const Image = createLucideIcon("image", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", key: "1lielz" }],
  ["path", { d: "M8 12a2 2 0 0 0 2-2V8H8", key: "1jfesj" }],
  ["path", { d: "M14 12a2 2 0 0 0 2-2V8h-2", key: "1dq9mh" }]
];
const MessageSquareQuote = createLucideIcon("message-square-quote", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", key: "1m0v6g" }],
  [
    "path",
    {
      d: "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z",
      key: "ohrbg2"
    }
  ]
];
const SquarePen = createLucideIcon("square-pen", __iconNode);
function textValue(primary, fallback) {
  return primary.trim() || fallback.trim();
}
function AboutPresentation({
  about,
  language = "en",
  isAdmin = false,
  preview = false,
  galleryImages = []
}) {
  var _a, _b;
  const [lightboxIndex, setLightboxIndex] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (event) => {
      if (event.key === "ArrowLeft") setLightboxIndex((current) => current === null ? null : (current - 1 + galleryImages.length) % galleryImages.length);
      if (event.key === "ArrowRight") setLightboxIndex((current) => current === null ? null : (current + 1) % galleryImages.length);
      if (event.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, galleryImages.length]);
  const isBangla = language === "bn";
  const clinicName = textValue(
    isBangla ? about.clinicNameBn : about.clinicNameEn,
    isBangla ? about.clinicNameEn : about.clinicNameBn
  );
  const description = textValue(
    isBangla ? about.descriptionBn : about.descriptionEn,
    isBangla ? about.descriptionEn : about.descriptionBn
  );
  const specialties = isBangla ? ((_a = about.specialtiesBn) == null ? void 0 : _a.length) ? about.specialtiesBn : about.specialties : about.specialties.length ? about.specialties : about.specialtiesBn ?? [];
  const affiliations = isBangla ? ((_b = about.affiliationsBn) == null ? void 0 : _b.length) ? about.affiliationsBn : about.affiliations : about.affiliations.length ? about.affiliations : about.affiliationsBn ?? [];
  const stats = [
    ...about.patientCount.trim() ? [
      {
        value: about.patientCount,
        label: "Patients Treated",
        labelBn: "রোগীকে সেবা",
        icon: "👥"
      }
    ] : [],
    ...about.yearsExperience > 0 ? [
      {
        value: `${about.yearsExperience}+`,
        label: "Years Experience",
        labelBn: "বছরের অভিজ্ঞতা",
        icon: "⭐"
      }
    ] : [],
    ...about.doctorCount > 0 ? [
      {
        value: `${about.doctorCount}`,
        label: "Expert Consultants",
        labelBn: "বিশেষজ্ঞ চিকিৎসক",
        icon: "🩺"
      }
    ] : [],
    {
      value: isBangla ? "ইংরেজি ও বাংলা" : "English & Bangla",
      label: "Languages",
      labelBn: "ভাষা",
      icon: "🌐"
    }
  ];
  if (!about.visible && !preview) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "section",
      {
        className: "relative border-y border-blue-100 bg-blue-50 px-4 py-14 sm:px-6",
        "data-ocid": preview ? "landing.trust_signals.preview" : "landing.trust_signals.section",
        children: [
          isAdmin && !preview && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                var _a2;
                (_a2 = document.querySelector(
                  '[data-ocid="admin_panel.open_modal_button"]'
                )) == null ? void 0 : _a2.click();
              },
              className: "absolute right-3 top-3 flex items-center gap-1.5 rounded-lg bg-amber-500/90 px-3 py-1.5 text-xs font-semibold text-white shadow transition-all hover:bg-amber-500",
              "data-ocid": "trust_signals.edit_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-3.5 w-3.5" }),
                " Edit"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
            clinicName && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "h2",
              {
                className: "mb-6 text-center font-display text-2xl font-bold text-foreground sm:text-3xl",
                lang: isBangla ? "bn" : "en",
                children: clinicName
              }
            ),
            stats.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4", children: stats.map((stat) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "rounded-2xl border border-blue-100 bg-white p-5 text-center shadow-sm",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-1 text-3xl", children: stat.icon }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-bold text-blue-700", children: stat.value }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: "mt-0.5 text-sm text-muted-foreground",
                      lang: isBangla ? "bn" : "en",
                      children: isBangla ? stat.labelBn : stat.label
                    }
                  )
                ]
              },
              `${stat.icon}-${stat.label}`
            )) }),
            description && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "p",
              {
                className: "mx-auto mb-4 max-w-2xl text-center text-sm text-muted-foreground",
                lang: isBangla ? "bn" : "en",
                children: description
              }
            ),
            affiliations.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-4 flex flex-wrap justify-center gap-2", children: affiliations.map((affiliation) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: "rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 shadow-sm",
                lang: isBangla ? "bn" : "en",
                children: [
                  "🏥 ",
                  affiliation
                ]
              },
              `affiliation-${affiliation}`
            )) }),
            specialties.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap justify-center gap-2", children: specialties.map((specialty) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary",
                lang: isBangla ? "bn" : "en",
                children: specialty
              },
              `specialty-${specialty}`
            )) }),
            galleryImages.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mb-3 text-center font-display text-xl font-bold text-slate-900", children: isBangla ? "ক্লিনিকের অভ্যন্তর" : "Inside Our Clinic" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3", children: galleryImages.slice(0, 6).map((image, index) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  className: "overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm",
                  onClick: () => preview ? void 0 : setLightboxIndex(index),
                  "aria-label": `View ${isBangla ? image.caption_bn || image.caption || image.title : image.caption || image.caption_bn || image.title}`,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "img",
                    {
                      src: image.thumbnail_url || image.image_url || "",
                      alt: isBangla ? image.alt_text || image.caption_bn || image.caption : image.alt_text || image.caption || image.caption_bn,
                      className: "aspect-[4/3] w-full object-cover",
                      loading: "lazy",
                      onError: (event) => {
                        event.currentTarget.style.display = "none";
                      }
                    }
                  )
                },
                String(image.id)
              )) })
            ] }),
            !preview && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, variant: "outline", className: "rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/clinic", children: "About our clinic" }) }) })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: lightboxIndex !== null, onOpenChange: (open) => {
      if (!open) setLightboxIndex(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { className: "max-w-5xl", children: lightboxIndex !== null && galleryImages[lightboxIndex] && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: isBangla ? galleryImages[lightboxIndex].caption_bn || galleryImages[lightboxIndex].title : galleryImages[lightboxIndex].caption || galleryImages[lightboxIndex].title || "Clinic photo" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex items-center justify-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: galleryImages[lightboxIndex].image_url || galleryImages[lightboxIndex].thumbnail_url || "", alt: galleryImages[lightboxIndex].alt_text || "", className: "max-h-[65dvh] w-full object-contain" }),
        galleryImages.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-label": "Previous image", onClick: () => setLightboxIndex((lightboxIndex - 1 + galleryImages.length) % galleryImages.length), className: "absolute left-2 rounded-full bg-white/90 p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-label": "Next image", onClick: () => setLightboxIndex((lightboxIndex + 1) % galleryImages.length), className: "absolute right-2 rounded-full bg-white/90 p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, {}) })
        ] })
      ] }),
      (isBangla ? galleryImages[lightboxIndex].caption_bn || galleryImages[lightboxIndex].caption : galleryImages[lightboxIndex].caption || galleryImages[lightboxIndex].caption_bn) && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: isBangla ? galleryImages[lightboxIndex].caption_bn || galleryImages[lightboxIndex].caption : galleryImages[lightboxIndex].caption || galleryImages[lightboxIndex].caption_bn })
    ] }) }) })
  ] });
}
const HERO_SCHEMA_VERSION = 1;
const HERO_TEXT_LIMITS = {
  introBadgeEn: 160,
  introBadgeBn: 160,
  taglineEn: 160,
  taglineBn: 160,
  subheadingEn: 180,
  subheadingBn: 180,
  heroTaglineEn: 220,
  heroTaglineBn: 220,
  heroDescriptionEn: 600,
  heroDescriptionBn: 600,
  patientCareTextEn: 220,
  patientCareTextBn: 220,
  service1LabelEn: 160,
  service1LabelBn: 160,
  service2LabelEn: 160,
  service2LabelBn: 160,
  service3LabelEn: 160,
  service3LabelBn: 160,
  cta1Label: 80,
  cta1LabelBn: 80,
  cta2Label: 80,
  cta2LabelBn: 80,
  cta1Destination: 2048,
  cta2Destination: 2048
};
const HERO_FIELDS = [
  "language",
  ...Object.keys(HERO_TEXT_LIMITS),
  "published"
];
function normalizeHeroSection(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  for (const field of HERO_FIELDS) {
    if (field in source) source[field];
  }
  return {
    language: source.language === "bn" ? "bn" : "en",
    introBadgeEn: typeof source.introBadgeEn === "string" ? source.introBadgeEn : "",
    introBadgeBn: typeof source.introBadgeBn === "string" ? source.introBadgeBn : "",
    taglineEn: typeof source.taglineEn === "string" ? source.taglineEn : "",
    taglineBn: typeof source.taglineBn === "string" ? source.taglineBn : "",
    subheadingEn: typeof source.subheadingEn === "string" ? source.subheadingEn : "",
    subheadingBn: typeof source.subheadingBn === "string" ? source.subheadingBn : "",
    heroTaglineEn: typeof source.heroTaglineEn === "string" ? source.heroTaglineEn : "",
    heroTaglineBn: typeof source.heroTaglineBn === "string" ? source.heroTaglineBn : "",
    heroDescriptionEn: typeof source.heroDescriptionEn === "string" ? source.heroDescriptionEn : "",
    heroDescriptionBn: typeof source.heroDescriptionBn === "string" ? source.heroDescriptionBn : "",
    patientCareTextEn: typeof source.patientCareTextEn === "string" ? source.patientCareTextEn : "",
    patientCareTextBn: typeof source.patientCareTextBn === "string" ? source.patientCareTextBn : "",
    service1LabelEn: typeof source.service1LabelEn === "string" ? source.service1LabelEn : "",
    service1LabelBn: typeof source.service1LabelBn === "string" ? source.service1LabelBn : "",
    service2LabelEn: typeof source.service2LabelEn === "string" ? source.service2LabelEn : "",
    service2LabelBn: typeof source.service2LabelBn === "string" ? source.service2LabelBn : "",
    service3LabelEn: typeof source.service3LabelEn === "string" ? source.service3LabelEn : "",
    service3LabelBn: typeof source.service3LabelBn === "string" ? source.service3LabelBn : "",
    cta1Label: typeof source.cta1Label === "string" ? source.cta1Label : "",
    cta1LabelBn: typeof source.cta1LabelBn === "string" ? source.cta1LabelBn : "",
    cta2Label: typeof source.cta2Label === "string" ? source.cta2Label : "",
    cta2LabelBn: typeof source.cta2LabelBn === "string" ? source.cta2LabelBn : "",
    cta1Destination: typeof source.cta1Destination === "string" ? source.cta1Destination : "#appointments",
    cta2Destination: typeof source.cta2Destination === "string" ? source.cta2Destination : "#emergency",
    published: source.published !== false,
    schema_version: HERO_SCHEMA_VERSION,
    revision: Number.isInteger(source.revision) ? Math.max(0, source.revision) : 0,
    updated_at: typeof source.updated_at === "string" ? source.updated_at : void 0
  };
}
function validateHeroSection(hero) {
  if (hero.language !== "en" && hero.language !== "bn")
    return "Choose a supported Hero language.";
  for (const [field, limit] of Object.entries(HERO_TEXT_LIMITS)) {
    const value = hero[field] ?? "";
    if (value.length > limit) return `${field} exceeds ${limit} characters.`;
    if (/<\/?[a-z][^>]*>/i.test(value) || /(?:javascript|vbscript|data)\s*:/i.test(value)) {
      return `${field} contains prohibited content.`;
    }
  }
  for (const field of ["cta1Destination", "cta2Destination"]) {
    if (!isSafeHeroDestination(hero[field] ?? "")) {
      return `${field} must be a safe HTTP(S), relative, or anchor URL.`;
    }
  }
  return null;
}
function isSafeHeroDestination(destination) {
  const value = destination.trim();
  if (!value) return true;
  if (/^(?:#|\/|\.\/|\?)/.test(value)) {
    return !Array.from(value).some((character) => {
      const code = character.charCodeAt(0);
      return code <= 31 || code === 127;
    });
  }
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
function runHeroDestination(destination, onEmergency, preview = false) {
  if (preview) return;
  const value = (destination == null ? void 0 : destination.trim()) ?? "";
  if (!value || value === "#emergency" || !isSafeHeroDestination(value)) {
    onEmergency == null ? void 0 : onEmergency();
    return;
  }
  if (value.startsWith("#")) {
    const element = document.querySelector(value);
    if (element) element.scrollIntoView({ behavior: "smooth" });
    else onEmergency == null ? void 0 : onEmergency();
    return;
  }
  if (value.startsWith("/") || value.startsWith("./") || value.startsWith("?")) {
    window.location.assign(value);
    return;
  }
  window.open(value, "_blank", "noopener,noreferrer");
}
function DoctorIllustration({ language }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      viewBox: "0 0 540 470",
      role: "img",
      "aria-label": language === "bn" ? "চিকিৎসকের চিত্র" : "Doctor illustration",
      className: "h-full w-full",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("defs", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "hero-circle", x1: "0", y1: "0", x2: "1", y2: "1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: "#dff7f5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "1", stopColor: "#a8e2e2" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "hero-coat", x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: "#ffffff" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "1", stopColor: "#edf7f8" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "282", cy: "238", r: "198", fill: "url(#hero-circle)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "282", cy: "238", r: "176", fill: "#bdebec", opacity: ".56" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M441 185c45-23 73-2 75 33-35-13-63-2-84 33-15-24-12-48 9-66Z",
            fill: "#55bbb2",
            opacity: ".46"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M455 242c40-20 67-4 70 25-30-10-54 0-72 28-13-20-12-39 2-53Z",
            fill: "#219e97",
            opacity: ".42"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M465 286c33-11 53 2 53 25-24-7-43 2-57 21-9-17-7-33 4-46Z",
            fill: "#7dcfc5",
            opacity: ".6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M455 170c29 23 48 57 58 102",
            fill: "none",
            stroke: "#319d99",
            strokeWidth: "5",
            strokeLinecap: "round",
            opacity: ".45"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M101 297c-27-18-45-11-52 10 23-5 41 4 54 25 10-16 9-29-2-35Z",
            fill: "#70c7bd",
            opacity: ".45"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M168 449c4-103 30-157 93-178h67c63 21 89 75 93 178Z",
            fill: "url(#hero-coat)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M247 272l35 25 35-25 25 177H222Z", fill: "#0d5f70" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M247 272l35 25-35 54-32-58Z", fill: "#f8ffff" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M317 272l-35 25 35 54 32-58Z", fill: "#f8ffff" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M266 300h32l13 29-29 42-29-42Z", fill: "#165d73" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M282 314l16 18-16 39-16-39Z", fill: "#0b4056" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M242 241v45c12 17 26 26 40 26s28-9 40-26v-45Z", fill: "#eab184" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M207 159c4-71 42-105 79-105 51 0 79 40 78 105l-13 73c-7 51-36 75-69 75-34 0-63-24-70-75Z",
            fill: "#f3c39d"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M208 168c-9-61 15-111 78-123 51-10 95 28 94 92-28-5-55-26-72-49-20 28-54 50-100 60Z",
            fill: "#12364d"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M214 145c-10 8-16 21-14 38 2 20 12 33 25 35Z", fill: "#edb98f" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M350 145c10 8 16 21 14 38-2 20-12 33-25 35Z", fill: "#edb98f" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M239 186c12-7 25-7 37 0",
            fill: "none",
            stroke: "#9d6b55",
            strokeWidth: "4",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M290 186c12-7 25-7 37 0",
            fill: "none",
            stroke: "#9d6b55",
            strokeWidth: "4",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M278 206c2 15 3 24 10 28",
            fill: "none",
            stroke: "#d99470",
            strokeWidth: "4",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M258 246c17 12 33 12 49 0",
            fill: "none",
            stroke: "#b86f62",
            strokeWidth: "4",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M211 260c-36 9-52 34-50 84",
            fill: "none",
            stroke: "#12364d",
            strokeWidth: "10",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M353 260c36 9 52 34 50 84",
            fill: "none",
            stroke: "#12364d",
            strokeWidth: "10",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "circle",
          {
            cx: "160",
            cy: "351",
            r: "20",
            fill: "#eafafa",
            stroke: "#12364d",
            strokeWidth: "8"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "circle",
          {
            cx: "404",
            cy: "351",
            r: "20",
            fill: "#eafafa",
            stroke: "#12364d",
            strokeWidth: "8"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M160 371c1 41 21 61 52 61h18",
            fill: "none",
            stroke: "#12364d",
            strokeWidth: "8",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M404 371c-1 41-21 61-52 61h-18",
            fill: "none",
            stroke: "#12364d",
            strokeWidth: "8",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "233", cy: "431", r: "9", fill: "#12364d" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "331", cy: "431", r: "9", fill: "#12364d" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M113 447c23-28 49-46 81-54l10 56Z", fill: "#dceff1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M451 447c-23-28-49-46-81-54l-10 56Z", fill: "#dceff1" })
      ]
    }
  );
}
function HeroPresentation({
  hero,
  preview = false,
  onEmergency,
  language = "en",
  className = ""
}) {
  if (!preview && hero.published === false) return null;
  const isBangla = language === "bn";
  const appointmentDestination = hero.cta1Destination && isSafeHeroDestination(hero.cta1Destination) ? hero.cta1Destination : "#appointments";
  const emergencyDestination = hero.cta2Destination && isSafeHeroDestination(hero.cta2Destination) ? hero.cta2Destination : "#emergency";
  const copy = {
    badge: (isBangla ? hero.introBadgeBn : hero.introBadgeEn) || (isBangla ? "সহানুভূতিশীল • পেশাদার • রোগীকেন্দ্রিক" : "COMPASSIONATE • PROFESSIONAL • PATIENT-FOCUSED"),
    heading: (isBangla ? hero.taglineBn : hero.taglineEn) || (isBangla ? "ডা. আরমান কবির কেয়ার" : "Dr. Arman Kabir Care"),
    consultation: (isBangla ? hero.subheadingBn : hero.subheadingEn) || (isBangla ? "চিকিৎসা পরামর্শ ও রোগীসেবা" : "Consultation and patient care"),
    motto: (isBangla ? hero.heroTaglineBn : hero.heroTaglineEn) || (isBangla ? "আপনার সুস্থতাই আমাদের অঙ্গীকার।" : "Your health is our commitment."),
    description: (isBangla ? hero.heroDescriptionBn : hero.heroDescriptionEn) || (isBangla ? "আধুনিক চিকিৎসা, যত্নশীল পরামর্শ এবং ব্যক্তিগত রোগীসেবা—একটি বিশ্বস্ত পরিবেশে।" : "Modern medical consultation, attentive care and personalized support in a trusted clinical environment."),
    appointment: (isBangla ? hero.cta1LabelBn : hero.cta1Label) || (isBangla ? "অ্যাপয়েন্টমেন্ট নিন" : "Book Appointment"),
    emergency: (isBangla ? hero.cta2LabelBn : hero.cta2Label) || (isBangla ? "জরুরি যোগাযোগ" : "Emergency Contact"),
    patientCare: (isBangla ? hero.patientCareTextBn : hero.patientCareTextEn) || (isBangla ? "রোগীর যত্নে বিশ্বস্ত ও সহানুভূতিশীল সেবা" : "Trusted and compassionate patient care")
  };
  const services = [
    {
      icon: Stethoscope,
      label: (isBangla ? hero.service1LabelBn : hero.service1LabelEn) || (isBangla ? "পেশাদার পরামর্শ" : "Professional consultation")
    },
    {
      icon: HeartPulse,
      label: (isBangla ? hero.service2LabelBn : hero.service2LabelEn) || (isBangla ? "রোগীকেন্দ্রিক পদ্ধতি" : "Patient-focused approach")
    },
    {
      icon: CalendarDays,
      label: (isBangla ? hero.service3LabelBn : hero.service3LabelEn) || (isBangla ? "সহজ অ্যাপয়েন্টমেন্ট" : "Easy appointments")
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      className: `relative isolate overflow-hidden bg-[radial-gradient(circle_at_82%_18%,rgba(153,246,228,.38),transparent_30%),linear-gradient(135deg,#ffffff_0%,#f0fdfa_48%,#ecfeff_100%)] ${className}`,
      "data-ocid": preview ? "hero.preview" : "landing.hero.section",
      "data-no-translate": "true",
      lang: language,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "absolute -left-32 top-10 h-80 w-80 rounded-full border border-teal-200/60 bg-teal-100/25"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "absolute right-[-10rem] top-[-10rem] h-[34rem] w-[34rem] rounded-full border border-cyan-100/80 bg-cyan-100/25"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "absolute inset-0 opacity-[0.2]",
            style: {
              backgroundImage: "radial-gradient(circle at 1px 1px, rgb(13 148 136 / 0.28) 1px, transparent 0)",
              backgroundSize: "28px 28px"
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pb-12 sm:pt-16 lg:px-8 lg:pb-14 lg:pt-24", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 xl:gap-16", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 mx-auto max-w-xl text-center lg:mx-0 lg:text-left", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/90 px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-teal-700 shadow-[0_8px_30px_-18px_rgba(15,118,110,.55)] backdrop-blur-sm sm:text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-4 w-4" }),
                copy.badge
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display mt-7 text-[2.65rem] font-bold leading-[1.02] tracking-[-0.035em] text-slate-900 sm:text-6xl lg:text-[3.65rem] xl:text-[4.25rem]", children: copy.heading }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto mt-6 h-1 w-28 rounded-full bg-gradient-to-r from-teal-500 to-cyan-400 lg:mx-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mt-6 font-display text-xl font-semibold text-teal-700 sm:text-2xl lg:text-[1.65rem]", children: copy.consultation }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-base font-semibold text-slate-700 sm:text-lg", children: copy.motto }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base sm:leading-8 lg:mx-0", children: copy.description }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "a",
                  {
                    href: preview ? void 0 : appointmentDestination,
                    onClick: (event) => {
                      var _a;
                      if (preview) {
                        event.preventDefault();
                        return;
                      }
                      if (appointmentDestination.startsWith("#")) {
                        event.preventDefault();
                        (_a = document.querySelector(appointmentDestination)) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth" });
                      }
                    },
                    className: "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal-600 px-7 py-3 text-sm font-bold text-white shadow-[0_14px_35px_-14px_rgba(13,148,136,.9)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-[0_18px_40px_-16px_rgba(13,148,136,.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 sm:text-base",
                    "data-ocid": "hero.book_appointment.primary_button",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "h-5 w-5" }),
                      copy.appointment
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => runHeroDestination(emergencyDestination, onEmergency, preview),
                    className: "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-red-300 bg-white/90 px-7 py-3 text-sm font-bold text-red-600 shadow-sm backdrop-blur-sm transition-[background-color,transform,border-color] hover:-translate-y-0.5 hover:border-red-400 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 sm:text-base",
                    "data-ocid": "hero.emergency.button",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Phone, { className: "h-5 w-5" }),
                      copy.emergency
                    ]
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative mx-auto h-[24rem] w-full max-w-[36rem] sm:h-[29rem] lg:h-[31rem]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: "absolute inset-[8%] rounded-[2.5rem] border border-white/80 bg-white/25 shadow-[0_30px_80px_-45px_rgba(15,118,110,.7)] backdrop-blur-[2px]"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute left-[8%] top-[12%] flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-7 w-7" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute right-[8%] top-[11%] h-6 w-6 rounded-full border-[7px] border-teal-300" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute bottom-[10%] left-[15%] h-10 w-10 rounded-full bg-sky-200/80" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-x-[2%] bottom-0 top-[2%]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DoctorIllustration, { language }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute bottom-[2%] right-[2%] z-[4] flex max-w-[13rem] items-center gap-3 rounded-2xl border border-teal-100 bg-white/95 px-4 py-3 shadow-[0_18px_45px_-18px_rgba(15,55,72,.45)] backdrop-blur-sm sm:right-[5%] sm:max-w-[15rem]", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeartPulse, { className: "h-5 w-5" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold leading-5 text-slate-700 sm:text-sm", children: copy.patientCare })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative mt-8 grid overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/90 shadow-[0_22px_55px_-28px_rgba(15,55,72,.45)] backdrop-blur-sm sm:grid-cols-3 lg:mt-12", children: services.map(({ icon: Icon, label }, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              "data-testid": "hero-service",
              className: `flex items-center justify-center gap-3 px-5 py-5 text-center transition-colors hover:bg-teal-50/70 sm:px-4 ${index > 0 ? "border-t border-slate-100 sm:border-l sm:border-t-0" : ""}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-5 w-5" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-bold text-slate-800 sm:text-base", children: label })
              ]
            },
            label
          )) })
        ] })
      ]
    }
  );
}
function HeroTab({
  config,
  registerHeroFlush
}) {
  const [h, setH] = reactExports.useState(() => normalizeHeroSection(config.heroSection));
  const [previewMode, setPreviewMode] = reactExports.useState("desktop");
  const [publishing, setPublishing] = reactExports.useState(false);
  const [draftReady, setDraftReady] = reactExports.useState(false);
  const [saveState, setSaveState] = reactExports.useState("idle");
  const [saveError, setSaveError] = reactExports.useState("");
  const [lastSavedAt, setLastSavedAt] = reactExports.useState(null);
  const [versions, setVersions] = reactExports.useState([]);
  const [historyOpen, setHistoryOpen] = reactExports.useState(false);
  const [historyLoading, setHistoryLoading] = reactExports.useState(false);
  const [selectedVersion, setSelectedVersion] = reactExports.useState(null);
  const hRef = reactExports.useRef(h);
  const revisionRef = reactExports.useRef(0);
  const dirtyRef = reactExports.useRef(false);
  const saveTimer = reactExports.useRef(null);
  const saveQueue = reactExports.useRef(Promise.resolve());
  hRef.current = h;
  reactExports.useEffect(() => {
    void heroService.loadAdmin().then((result) => {
      const draft = normalizeHeroSection(result.draft);
      setH(draft);
      hRef.current = draft;
      revisionRef.current = draft.revision ?? 0;
    }).catch((error) => {
      setSaveState("error");
      setSaveError(error instanceof Error ? error.message : "Could not load the Hero draft.");
    }).finally(() => setDraftReady(true));
  }, []);
  const saveLatest = reactExports.useCallback(() => {
    const operation = saveQueue.current.then(async () => {
      const snapshot = hRef.current;
      const expectedRevision = revisionRef.current;
      const validationError = validateHeroSection(snapshot);
      if (validationError) {
        dirtyRef.current = true;
        setSaveState("error");
        setSaveError(validationError);
        throw new Error(validationError);
      }
      setSaveState("saving");
      try {
        const result = await heroService.saveDraft(snapshot, expectedRevision);
        const saved = normalizeHeroSection(result.hero);
        revisionRef.current = saved.revision ?? expectedRevision + 1;
        if (hRef.current === snapshot) {
          dirtyRef.current = false;
          setSaveState("saved");
          setLastSavedAt(saved.updated_at ?? (/* @__PURE__ */ new Date()).toISOString());
        } else {
          setSaveState("pending");
        }
        setSaveError("");
      } catch (error) {
        dirtyRef.current = true;
        setSaveState("error");
        setSaveError(error instanceof Error ? error.message : "Could not save the Hero draft.");
        throw error;
      }
    });
    saveQueue.current = operation.catch(() => void 0);
    return operation;
  }, []);
  const updateDraft = (patch) => {
    setH((current) => {
      const next = { ...current, ...patch };
      hRef.current = next;
      dirtyRef.current = true;
      setSaveState("pending");
      setSaveError("");
      return next;
    });
    if (saveTimer.current) clearTimeout(saveTimer.current);
    if (draftReady) {
      saveTimer.current = window.setTimeout(() => {
        void saveLatest().catch(() => void 0);
      }, 600);
    }
  };
  const flushPending = reactExports.useCallback(async () => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    if (dirtyRef.current) await saveLatest();
  }, [saveLatest]);
  reactExports.useEffect(() => {
    registerHeroFlush == null ? void 0 : registerHeroFlush(flushPending);
    return () => registerHeroFlush == null ? void 0 : registerHeroFlush(null);
  }, [flushPending, registerHeroFlush]);
  reactExports.useEffect(() => {
    const warnBeforeUnload = (event) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, []);
  const runProtectedAction = async (action, onSuccess) => {
    await flushPending();
    const result = await action();
    onSuccess(result);
  };
  const publishHero = async () => {
    setPublishing(true);
    try {
      await runProtectedAction(
        () => heroService.publish(revisionRef.current),
        (result) => {
          const published = normalizeHeroSection(result.hero);
          setH(published);
          hRef.current = published;
          revisionRef.current = published.revision ?? revisionRef.current;
          dirtyRef.current = false;
          setSaveState("saved");
          setLastSavedAt(published.updated_at ?? (/* @__PURE__ */ new Date()).toISOString());
        }
      );
      ue.success("Hero published.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not publish Hero.";
      if (/changed elsewhere|reload|409|conflict/i.test(message)) {
        try {
          const latest = await heroService.loadAdmin();
          const draft = normalizeHeroSection(latest.draft);
          setH(draft);
          hRef.current = draft;
          revisionRef.current = draft.revision ?? revisionRef.current;
          dirtyRef.current = false;
          setSaveState("saved");
        } catch {
        }
        ue.error("Conflict detected. The latest server draft was loaded; review it before retrying.");
      } else {
        ue.error(message);
      }
    } finally {
      setPublishing(false);
    }
  };
  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      await flushPending();
      const result = await heroService.loadHistory();
      setVersions(result.versions);
      setHistoryOpen(true);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load Hero history.");
    } finally {
      setHistoryLoading(false);
    }
  };
  const restoreVersion = async (version) => {
    if (!window.confirm(`Restore version ${version.version_number} as a draft? The published Hero will not change.`)) return;
    try {
      await runProtectedAction(
        () => heroService.restore(version.id, revisionRef.current),
        (result) => {
          const restored = normalizeHeroSection(result.hero);
          setH(restored);
          hRef.current = restored;
          revisionRef.current = restored.revision ?? revisionRef.current;
          dirtyRef.current = false;
          setSaveState("saved");
          setSelectedVersion(null);
          setHistoryOpen(false);
        }
      );
      ue.success(`Version ${version.version_number} restored as a draft.`);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not restore the Hero version.");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-5 lg:grid-cols-[390px_minmax(0,1fr)]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-h-[70vh] space-y-5 overflow-y-auto pr-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: () => void publishHero(), disabled: publishing, children: publishing ? "Publishing…" : "Publish" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: !draftReady || saveState === "saving", onClick: () => void saveLatest().then(() => ue.success("Hero draft saved")).catch(() => void 0), children: "Save Draft" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            size: "sm",
            variant: "outline",
            onClick: () => {
              sessionStorage.setItem("heroFullDraftPreview", JSON.stringify(hRef.current));
              window.open("/?hero_preview=1", "_blank", "noopener,noreferrer");
            },
            children: "Unpublished Draft Preview"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: publishing, onClick: () => void runProtectedAction(() => heroService.unpublish(revisionRef.current), () => void 0).then(() => ue.success("Hero unpublished")).catch((error) => ue.error(error instanceof Error ? error.message : "Could not unpublish")), children: "Unpublish" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: "ghost", onClick: () => {
          if (!window.confirm("Reset the draft to system defaults? Published content will not change.")) return;
          void runProtectedAction(() => heroService.resetDraft(revisionRef.current), (result) => {
            const reset = normalizeHeroSection(result.hero);
            setH(reset);
            hRef.current = reset;
            revisionRef.current = reset.revision ?? revisionRef.current;
            dirtyRef.current = false;
          }).then(() => ue.success("Hero draft reset")).catch((error) => ue.error(error instanceof Error ? error.message : "Reset failed"));
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "mr-1 size-3" }),
          "Reset Draft"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: historyLoading, onClick: () => void loadHistory(), children: historyLoading ? "Loading…" : "Version History" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("output", { "aria-live": "polite", className: "block rounded-lg border px-3 py-2 text-xs", children: [
        saveState === "pending" && "Unsaved changes",
        saveState === "saving" && "Saving…",
        saveState === "saved" && `Saved${lastSavedAt ? ` at ${new Date(lastSavedAt).toLocaleTimeString()}` : ""}`,
        saveState === "error" && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-destructive", children: [
          "Save failed: ",
          saveError,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "font-semibold underline", onClick: () => void saveLatest().catch(() => void 0), children: "Retry" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Hero language" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-10 w-full rounded-md border px-3 text-sm", value: h.language ?? "en", onChange: (e) => updateDraft({ language: e.target.value }), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "en", children: "English" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "bn", children: "বাংলা" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800", children: "Only text and language are editable. Portraits, icons, colours, spacing and layout are fixed." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Intro badge (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.introBadgeEn ?? "", onChange: (e) => updateDraft({ introBadgeEn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Intro badge (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h.introBadgeBn ?? "", onChange: (e) => updateDraft({ introBadgeBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Appointment destination" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.cta1Destination ?? "#appointments", onChange: (e) => updateDraft({ cta1Destination: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Emergency destination" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.cta2Destination ?? "#emergency", onChange: (e) => updateDraft({ cta2Destination: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Main heading (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 2, value: h.taglineEn, onChange: (e) => updateDraft({ taglineEn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Main heading (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 2, lang: "bn", value: h.taglineBn, onChange: (e) => updateDraft({ taglineBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Consultation heading (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.subheadingEn, onChange: (e) => updateDraft({ subheadingEn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Consultation heading (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h.subheadingBn, onChange: (e) => updateDraft({ subheadingBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinic motto (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.heroTaglineEn ?? "", onChange: (e) => updateDraft({ heroTaglineEn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinic motto (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h.heroTaglineBn ?? "", onChange: (e) => updateDraft({ heroTaglineBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Description (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 3, value: h.heroDescriptionEn ?? "", onChange: (e) => updateDraft({ heroDescriptionEn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Description (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 3, lang: "bn", value: h.heroDescriptionBn ?? "", onChange: (e) => updateDraft({ heroDescriptionBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Appointment label (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.cta1Label, onChange: (e) => updateDraft({ cta1Label: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Appointment label (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h.cta1LabelBn, onChange: (e) => updateDraft({ cta1LabelBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Emergency label (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.cta2Label, onChange: (e) => updateDraft({ cta2Label: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Emergency label (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h.cta2LabelBn, onChange: (e) => updateDraft({ cta2LabelBn: e.target.value }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Patient-care card (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h.patientCareTextEn ?? "", onChange: (e) => updateDraft({ patientCareTextEn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Patient-care card (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h.patientCareTextBn ?? "", onChange: (e) => updateDraft({ patientCareTextBn: e.target.value }) })
        ] })
      ] }),
      [
        { index: 1, label: "Professional consultation" },
        { index: 2, label: "Patient-focused approach" },
        { index: 3, label: "Easy appointments" }
      ].map(({ index, label }) => {
        const englishKey = `service${index}LabelEn`;
        const banglaKey = `service${index}LabelBn`;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { children: [
              label,
              " (English)"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: h[englishKey] ?? "", onChange: (e) => updateDraft({ [englishKey]: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { children: [
              label,
              " (Bangla)"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: h[banglaKey] ?? "", onChange: (e) => updateDraft({ [banglaKey]: e.target.value }) })
          ] })
        ] }, index);
      })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 rounded-xl border bg-muted/30 p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: "Live preview" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewMode === "desktop" ? "default" : "outline", onClick: () => setPreviewMode("desktop"), children: "Desktop" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewMode === "mobile" ? "default" : "outline", onClick: () => setPreviewMode("mobile"), children: "Mobile" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: previewMode === "mobile" ? "mx-auto max-w-[390px] overflow-hidden rounded-xl border shadow-lg" : "w-full overflow-hidden rounded-xl border shadow-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeroPresentation, { hero: h, preview: true, language: h.language ?? "en" }) })
    ] }),
    historyOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-2 space-y-3 rounded-xl border p-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Version history" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => {
          setHistoryOpen(false);
          setSelectedVersion(null);
        }, children: "Close" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-[260px_1fr]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-h-72 space-y-2 overflow-y-auto", children: [
          versions.map((version) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "w-full rounded-lg border p-3 text-left text-xs hover:bg-muted", onClick: () => setSelectedVersion(version), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
              "Version ",
              version.version_number
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "block text-muted-foreground", children: [
              version.created_at,
              " · ",
              version.created_actor.name ?? version.created_actor.role
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block", children: version.change_description ?? "Published Hero" })
          ] }, version.id)),
          versions.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published versions yet." })
        ] }),
        (selectedVersion == null ? void 0 : selectedVersion.hero) ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-hidden rounded-lg border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeroPresentation, { hero: selectedVersion.hero, preview: true, language: selectedVersion.hero.language ?? "en" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: () => void restoreVersion(selectedVersion), children: "Restore as draft" })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Select a version to preview it." })
      ] })
    ] })
  ] });
}
function EmergencyTab({
  config,
  updateEmergencyContacts,
  resetSection
}) {
  const contacts = config.emergencyContacts;
  const update = (idx, field, val) => {
    const updated = contacts.map(
      (c, i) => i === idx ? { ...c, [field]: val } : c
    );
    updateEmergencyContacts(updated);
  };
  const addContact = () => {
    updateEmergencyContacts([
      ...contacts,
      { doctorName: "", doctorNameBn: "", whatsappNumber: "", prefilledMessage: "", prefilledMessageBn: "" }
    ]);
  };
  const removeContact = (idx) => {
    updateEmergencyContacts(contacts.filter((_, i) => i !== idx));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Emergency WhatsApp contacts" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            size: "sm",
            variant: "outline",
            className: "gap-1 text-xs",
            onClick: addContact,
            "data-ocid": "admin_panel.emergency.add_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "w-3.5 h-3.5" }),
              " Add"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            size: "sm",
            variant: "ghost",
            className: "gap-1 text-xs",
            onClick: () => {
              resetSection("emergencyContacts");
              ue.success("Emergency contacts reset.");
            },
            "data-ocid": "admin_panel.emergency.reset_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3 h-3" }),
              " Reset"
            ]
          }
        )
      ] })
    ] }),
    contacts.map((c, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "border border-border rounded-xl p-3 space-y-2 relative",
        "data-ocid": `admin_panel.emergency.item.${idx + 1}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => removeContact(idx),
              className: "absolute top-2 right-2 p-1 rounded hover:bg-destructive/10",
              "aria-label": "Remove contact",
              "data-ocid": `admin_panel.emergency.delete_button.${idx + 1}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleMinus, { className: "w-4 h-4 text-destructive" })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs", children: "Doctor Name" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: c.doctorName,
                onChange: (e) => update(idx, "doctorName", e.target.value),
                placeholder: "Dr. Name",
                className: "h-8 text-xs",
                "data-ocid": `admin_panel.emergency.name.input.${idx + 1}`
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs", children: "Doctor Name (Bangla)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: c.doctorNameBn ?? "",
                onChange: (e) => update(idx, "doctorNameBn", e.target.value),
                lang: "bn",
                style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" },
                className: "h-8 text-xs"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs", children: "WhatsApp Number (international, no +)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: c.whatsappNumber,
                onChange: (e) => update(idx, "whatsappNumber", e.target.value),
                placeholder: "8801XXXXXXXXX",
                className: "h-8 text-xs",
                "data-ocid": `admin_panel.emergency.number.input.${idx + 1}`
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs", children: "Pre-filled Message" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: c.prefilledMessage,
                onChange: (e) => update(idx, "prefilledMessage", e.target.value),
                placeholder: "Hello Doctor...",
                className: "h-8 text-xs",
                "data-ocid": `admin_panel.emergency.msg.input.${idx + 1}`
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs", children: "Pre-filled Message (Bangla)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: c.prefilledMessageBn ?? "",
                onChange: (e) => update(idx, "prefilledMessageBn", e.target.value),
                lang: "bn",
                style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" },
                className: "h-8 text-xs"
              }
            )
          ] })
        ]
      },
      idx
    ))
  ] });
}
function FAQsTab({ config, updateFAQs }) {
  const [headingEditing, setHeadingEditing] = reactExports.useState(false);
  const [headingDraft, setHeadingDraft] = reactExports.useState(config.faqsSection.heading);
  const [headingBnDraft, setHeadingBnDraft] = reactExports.useState(config.faqsSection.headingBn ?? "");
  const [editingId, setEditingId] = reactExports.useState(null);
  const [questionDraft, setQuestionDraft] = reactExports.useState("");
  const [questionBnDraft, setQuestionBnDraft] = reactExports.useState("");
  const [answerDraft, setAnswerDraft] = reactExports.useState("");
  const [answerBnDraft, setAnswerBnDraft] = reactExports.useState("");
  const [newQuestion, setNewQuestion] = reactExports.useState("");
  const [newQuestionBn, setNewQuestionBn] = reactExports.useState("");
  const [newAnswer, setNewAnswer] = reactExports.useState("");
  const [newAnswerBn, setNewAnswerBn] = reactExports.useState("");
  const [saving, setSaving] = reactExports.useState(false);
  const saveFAQs = async (faqs) => {
    setSaving(true);
    try {
      await updateFAQs({ faqs });
      ue.success("FAQs saved.");
      return true;
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save FAQs.");
      return false;
    } finally {
      setSaving(false);
    }
  };
  const saveHeading = async () => {
    setSaving(true);
    try {
      await updateFAQs({ heading: headingDraft.trim(), headingBn: headingBnDraft.trim() });
      setHeadingEditing(false);
      ue.success("FAQ heading saved.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save heading.");
    } finally {
      setSaving(false);
    }
  };
  const addFAQ = async () => {
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    const saved = await saveFAQs([
      ...config.faqsSection.faqs,
      {
        id: Date.now().toString(36),
        question: newQuestion.trim(),
        questionBn: newQuestionBn.trim(),
        answer: newAnswer.trim(),
        answerBn: newAnswerBn.trim()
      }
    ]);
    if (saved) {
      setNewQuestion("");
      setNewQuestionBn("");
      setNewAnswer("");
      setNewAnswerBn("");
    }
  };
  const saveEdit = async () => {
    if (!editingId || !questionDraft.trim() || !answerDraft.trim()) return;
    const saved = await saveFAQs(
      config.faqsSection.faqs.map(
        (faq) => faq.id === editingId ? { ...faq, question: questionDraft.trim(), questionBn: questionBnDraft.trim(), answer: answerDraft.trim(), answerBn: answerBnDraft.trim() } : faq
      )
    );
    if (saved) setEditingId(null);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      headingEditing ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid flex-1 gap-2 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: headingDraft, onChange: (event) => setHeadingDraft(event.target.value), "aria-label": "FAQ section heading" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: headingBnDraft, onChange: (event) => setHeadingBnDraft(event.target.value), "aria-label": "Bangla FAQ section heading", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" } })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: config.faqsSection.heading }),
        config.faqsSection.headingBn && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", lang: "bn", children: config.faqsSection.headingBn })
      ] }),
      headingEditing ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: saveHeading, disabled: saving, children: "Save" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          size: "sm",
          variant: "outline",
          onClick: () => {
            setHeadingDraft(config.faqsSection.heading);
            setHeadingBnDraft(config.faqsSection.headingBn ?? "");
            setHeadingEditing(true);
          },
          children: "Edit heading"
        }
      )
    ] }),
    config.faqsSection.faqs.map((faq) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 border-b pb-3", children: editingId === faq.id ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          value: questionDraft,
          onChange: (event) => setQuestionDraft(event.target.value),
          "aria-label": "FAQ question"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: questionBnDraft, onChange: (event) => setQuestionBnDraft(event.target.value), "aria-label": "Bangla FAQ question", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" } }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Textarea,
        {
          value: answerDraft,
          onChange: (event) => setAnswerDraft(event.target.value),
          "aria-label": "FAQ answer"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { value: answerBnDraft, onChange: (event) => setAnswerBnDraft(event.target.value), "aria-label": "Bangla FAQ answer", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" } }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: saveEdit, disabled: saving, children: "Save" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => setEditingId(null), children: "Cancel" })
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: faq.question }),
        faq.questionBn && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", lang: "bn", children: faq.questionBn }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: faq.answer }),
        faq.answerBn && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", lang: "bn", children: faq.answerBn })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          size: "sm",
          variant: "ghost",
          onClick: () => {
            setEditingId(faq.id);
            setQuestionDraft(faq.question);
            setQuestionBnDraft(faq.questionBn ?? "");
            setAnswerDraft(faq.answer);
            setAnswerBnDraft(faq.answerBn ?? "");
          },
          children: "Edit"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          size: "sm",
          variant: "ghost",
          "aria-label": "Delete FAQ",
          disabled: saving,
          onClick: () => void saveFAQs(config.faqsSection.faqs.filter((item) => item.id !== faq.id)),
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
        }
      )
    ] }) }, faq.id)),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 border-t pt-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs", children: "Add a question" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          value: newQuestion,
          onChange: (event) => setNewQuestion(event.target.value),
          placeholder: "Question"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: newQuestionBn, onChange: (event) => setNewQuestionBn(event.target.value), placeholder: "প্রশ্ন", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" } }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Textarea,
        {
          value: newAnswer,
          onChange: (event) => setNewAnswer(event.target.value),
          placeholder: "Answer"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { value: newAnswerBn, onChange: (event) => setNewAnswerBn(event.target.value), placeholder: "উত্তর", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" } }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          size: "sm",
          onClick: addFAQ,
          disabled: saving || !newQuestion.trim() || !newAnswer.trim(),
          children: "Add FAQ"
        }
      )
    ] })
  ] });
}
function AdminPasswordTab() {
  const [currentPassword, setCurrentPassword] = reactExports.useState("");
  const [newPassword, setNewPassword] = reactExports.useState("");
  const [confirmPassword, setConfirmPassword] = reactExports.useState("");
  const [saving, setSaving] = reactExports.useState(false);
  const changePassword = async (event) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      ue.error("The new passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      await authService.changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      ue.success("Administrator password changed.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not change password.");
    } finally {
      setSaving(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "space-y-4", onSubmit: changePassword, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "admin-current-password", children: "Current password" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "admin-current-password",
          type: "password",
          autoComplete: "current-password",
          value: currentPassword,
          onChange: (event) => setCurrentPassword(event.target.value),
          required: true
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "admin-new-password", children: "New password" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "admin-new-password",
          type: "password",
          autoComplete: "new-password",
          minLength: 12,
          maxLength: 128,
          value: newPassword,
          onChange: (event) => setNewPassword(event.target.value),
          required: true
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "admin-confirm-password", children: "Confirm new password" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "admin-confirm-password",
          type: "password",
          autoComplete: "new-password",
          minLength: 12,
          maxLength: 128,
          value: confirmPassword,
          onChange: (event) => setConfirmPassword(event.target.value),
          required: true
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "submit", disabled: saving || !currentPassword || !newPassword || !confirmPassword, children: saving ? "Changing password..." : "Change password" })
  ] });
}
function AdminFrontPagePanel(props) {
  const [open, setOpen] = reactExports.useState(false);
  const canManageHero = props.canManageHero !== false;
  const [activeTab, setActiveTab] = reactExports.useState(canManageHero ? "hero" : "emergency");
  const heroFlushRef = reactExports.useRef(null);
  const registerHeroFlush = reactExports.useCallback((flush) => {
    heroFlushRef.current = flush;
  }, []);
  const changeTab = async (nextTab) => {
    var _a;
    if (nextTab === activeTab) return;
    try {
      await ((_a = heroFlushRef.current) == null ? void 0 : _a.call(heroFlushRef));
      setActiveTab(nextTab);
    } catch {
      ue.error("Hero changes could not be saved. Retry or keep editing before leaving.");
    }
  };
  const changeOpen = async (nextOpen) => {
    var _a;
    if (!nextOpen) {
      try {
        await ((_a = heroFlushRef.current) == null ? void 0 : _a.call(heroFlushRef));
      } catch {
        ue.error("Hero changes could not be saved. The editor remains open.");
        return;
      }
    }
    setOpen(nextOpen);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => setOpen(true),
        className: "fixed bottom-20 left-4 z-50 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2 font-semibold text-sm transition-all active:scale-95 md:bottom-6",
        "data-ocid": "admin_panel.open_modal_button",
        "aria-label": "Edit Front Page",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "w-4 h-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Edit Front Page" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sheet, { open, onOpenChange: (nextOpen) => void changeOpen(nextOpen), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      SheetContent,
      {
        side: "left",
        className: "w-full sm:w-[420px] overflow-y-auto",
        "data-ocid": "admin_panel.sheet",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SheetHeader, { className: "mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SheetTitle, { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "w-4 h-4 text-amber-600" }),
            "Edit Front Page"
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("output", { className: "mb-3 block min-h-5 text-xs text-muted-foreground", "aria-live": "polite", children: props.saveStatus === "pending" || props.saveStatus === "saving" ? "Saving changes..." : props.saveStatus === "saved" ? "All changes saved" : props.saveStatus === "error" ? "Changes were not saved. Edit again to retry." : "" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Tabs, { value: activeTab, onValueChange: (value) => void changeTab(value), className: "space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsList, { className: "grid grid-cols-2 w-full", children: [
              canManageHero && /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "hero", "data-ocid": "admin_panel.hero.tab", children: "Hero" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                TabsTrigger,
                {
                  value: "emergency",
                  "data-ocid": "admin_panel.emergency.tab",
                  children: "Emergency"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsList, { className: "grid grid-cols-4 w-full mt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                TabsTrigger,
                {
                  value: "testimonials",
                  "data-ocid": "admin_panel.testimonials.tab",
                  children: "Testimonials"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "gallery", "data-ocid": "admin_panel.gallery.tab", children: "Gallery" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "faqs", "data-ocid": "admin_panel.faqs.tab", children: "FAQs" }),
              props.allowPasswordChange !== false && /* @__PURE__ */ jsxRuntimeExports.jsx(
                TabsTrigger,
                {
                  value: "security",
                  "data-ocid": "admin_panel.security.tab",
                  children: "Security"
                }
              )
            ] }),
            canManageHero && /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "hero", forceMount: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeroTab, { config: props.config, registerHeroFlush }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "emergency", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              EmergencyTab,
              {
                config: props.config,
                updateEmergencyContacts: props.updateEmergencyContacts,
                resetSection: props.resetSection
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "testimonials", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Megaphone, { className: "w-4 h-4 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Manage testimonials directly on the page — use the Add / Edit / Delete controls in the Testimonials section below." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  variant: "outline",
                  className: "w-full gap-2",
                  onClick: () => {
                    setOpen(false);
                    setTimeout(() => {
                      var _a;
                      (_a = document.getElementById("testimonials")) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth" });
                    }, 300);
                  },
                  "data-ocid": "admin_panel.testimonials.goto_button",
                  children: "Go to Testimonials Section"
                }
              )
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "gallery", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                variant: "outline",
                className: "w-full gap-2",
                onClick: () => {
                  setOpen(false);
                  setTimeout(() => {
                    var _a;
                    (_a = document.getElementById("gallery")) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth" });
                  }, 300);
                },
                "data-ocid": "admin_panel.gallery.goto_button",
                children: "Go to Gallery Section"
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "faqs", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FAQsTab, { config: props.config, updateFAQs: props.updateFAQs }) }),
            props.allowPasswordChange !== false && /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "security", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminPasswordTab, {}) })
          ] })
        ]
      }
    ) })
  ] });
}
const blankForm = {
  title: "",
  description: "",
  category: "",
  youtube_url: "",
  thumbnail_url: "",
  duration_minutes: "",
  access_type: "free",
  price: "0",
  currency: "BDT",
  is_published: false
};
function toInput(video) {
  return {
    title: video.title,
    description: video.description,
    category: video.category,
    youtube_url: video.youtube_url,
    thumbnail_url: video.thumbnail_url ?? "",
    duration_minutes: String(video.duration_seconds / 60),
    access_type: video.access_type,
    price: String(video.price),
    currency: video.currency,
    is_published: Boolean(video.is_published)
  };
}
function toPayload(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    category: form.category.trim(),
    youtube_url: form.youtube_url.trim(),
    thumbnail_url: form.thumbnail_url.trim(),
    duration_seconds: Math.round(Number(form.duration_minutes || 0) * 60),
    access_type: form.access_type,
    price: form.access_type === "free" ? 0 : Number(form.price),
    currency: form.currency.trim().toUpperCase(),
    is_published: form.is_published
  };
}
function AdminVideoLibrary() {
  const [videos, setVideos] = reactExports.useState([]);
  const [form, setForm] = reactExports.useState(blankForm);
  const [editingId, setEditingId] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(true);
  const [saving, setSaving] = reactExports.useState(false);
  const [error, setError] = reactExports.useState("");
  const loadVideos = reactExports.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setVideos(await learningVideoService.adminList());
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load videos."
      );
    } finally {
      setLoading(false);
    }
  }, []);
  reactExports.useEffect(() => {
    void loadVideos();
  }, [loadVideos]);
  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };
  const resetForm = () => {
    setEditingId(null);
    setForm(blankForm);
  };
  const saveVideo = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await learningVideoService.save({
        ...toPayload(form),
        ...editingId === null ? {} : { id: editingId }
      });
      ue.success(editingId === null ? "Video created." : "Video updated.");
      resetForm();
      await loadVideos();
    } catch (saveError) {
      ue.error(
        saveError instanceof Error ? saveError.message : "Could not save this video."
      );
    } finally {
      setSaving(false);
    }
  };
  const togglePublished = async (video) => {
    try {
      await learningVideoService.save({
        ...toPayload(toInput(video)),
        id: video.id,
        is_published: !video.is_published
      });
      ue.success(
        video.is_published ? "Video unpublished." : "Video published."
      );
      await loadVideos();
    } catch (saveError) {
      ue.error(
        saveError instanceof Error ? saveError.message : "Could not update publication."
      );
    }
  };
  const deleteVideo = async (video) => {
    if (!window.confirm(
      `Delete “${video.title}”? Purchase and progress history will be retained.`
    )) {
      return;
    }
    try {
      await learningVideoService.remove(video.id);
      ue.success("Video deleted.");
      if (editingId === video.id) resetForm();
      await loadVideos();
    } catch (deleteError) {
      ue.error(
        deleteError instanceof Error ? deleteError.message : "Could not delete this video."
      );
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { "data-ocid": "admin_video_library.panel", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Video, { className: "h-5 w-5 text-primary" }),
        "Medical Education Videos"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Manage YouTube references and catalog details. Paid playback stays locked until a real payment verifier is configured." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-6", children: [
      error && /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { variant: "destructive", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDescription, { className: "flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: error }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            type: "button",
            size: "sm",
            variant: "outline",
            onClick: () => void loadVideos(),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-2 h-4 w-4" }),
              " Retry"
            ]
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          onSubmit: saveVideo,
          className: "grid gap-4 rounded-xl border bg-muted/20 p-4 md:grid-cols-2",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-title", children: "Title" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "learning-video-title",
                  maxLength: 255,
                  required: true,
                  value: form.title,
                  onChange: (event) => updateForm("title", event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-category", children: "Category" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "learning-video-category",
                  maxLength: 120,
                  required: true,
                  value: form.category,
                  onChange: (event) => updateForm("category", event.target.value),
                  placeholder: "e.g. Cardiology"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 md:col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-description", children: "Description" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Textarea,
                {
                  id: "learning-video-description",
                  maxLength: 1e4,
                  rows: 3,
                  value: form.description,
                  onChange: (event) => updateForm("description", event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 md:col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-youtube", children: "YouTube video ID or URL" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "learning-video-youtube",
                  required: true,
                  value: form.youtube_url,
                  onChange: (event) => updateForm("youtube_url", event.target.value),
                  placeholder: "https://www.youtube.com/watch?v=..."
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 md:col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-thumbnail", children: "Thumbnail URL (optional)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "learning-video-thumbnail",
                  type: "url",
                  value: form.thumbnail_url,
                  onChange: (event) => updateForm("thumbnail_url", event.target.value),
                  placeholder: "https://…"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-duration", children: "Duration (minutes)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  id: "learning-video-duration",
                  type: "number",
                  min: "0",
                  max: "1440",
                  step: "0.1",
                  value: form.duration_minutes,
                  onChange: (event) => updateForm("duration_minutes", event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-access", children: "Access" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  id: "learning-video-access",
                  value: form.access_type,
                  onChange: (event) => {
                    const accessType = event.target.value;
                    updateForm("access_type", accessType);
                    if (accessType === "free") updateForm("price", "0");
                  },
                  className: "h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "free", children: "Free" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "paid", children: "Paid" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "learning-video-price", children: "Price" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Input,
                  {
                    id: "learning-video-price",
                    type: "number",
                    min: "0",
                    step: "0.01",
                    required: form.access_type === "paid",
                    disabled: form.access_type === "free",
                    value: form.price,
                    onChange: (event) => updateForm("price", event.target.value)
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Input,
                  {
                    "aria-label": "Currency code",
                    maxLength: 3,
                    className: "w-24 uppercase",
                    value: form.currency,
                    onChange: (event) => updateForm("currency", event.target.value)
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 self-end pb-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: form.is_published,
                  onChange: (event) => updateForm("is_published", event.target.checked)
                }
              ),
              "Published on homepage"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 md:col-span-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "submit", disabled: saving, className: "gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
                saving ? "Saving…" : editingId === null ? "Create video" : "Save changes"
              ] }),
              editingId !== null && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: resetForm, children: "Cancel edit" })
            ] })
          ]
        }
      ),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: "py-4 text-center text-sm text-muted-foreground",
          "aria-live": "polite",
          children: "Loading video records…"
        }
      ) : videos.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground", children: "No videos yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: videos.map((video) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-1 flex flex-wrap items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-semibold", children: video.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Badge,
                  {
                    variant: video.is_published ? "secondary" : "outline",
                    children: video.is_published ? "Published" : "Unpublished"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "capitalize", children: video.access_type })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
                video.category,
                " · ",
                Math.ceil(video.duration_seconds / 60),
                " ",
                "min",
                video.access_type === "paid" && ` · ${video.currency} ${Number(video.price).toFixed(2)}`
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex shrink-0 flex-wrap gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "outline",
                  onClick: () => {
                    setEditingId(video.id);
                    setForm(toInput(video));
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "mr-1.5 h-4 w-4" }),
                    " Edit"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "outline",
                  onClick: () => void togglePublished(video),
                  children: video.is_published ? "Unpublish" : "Publish"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "destructive",
                  onClick: () => void deleteVideo(video),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "mr-1.5 h-4 w-4" }),
                    " Delete"
                  ]
                }
              )
            ] })
          ]
        },
        video.id
      )) })
    ] })
  ] });
}
const EMPTY_SITE_CONFIG = {
  heroSection: {
    language: "en",
    introBadgeEn: "",
    introBadgeBn: "",
    taglineEn: "",
    taglineBn: "",
    subheadingEn: "",
    subheadingBn: "",
    heroTaglineEn: "",
    heroTaglineBn: "",
    heroDescriptionEn: "",
    heroDescriptionBn: "",
    patientCareTextEn: "",
    patientCareTextBn: "",
    service1LabelEn: "",
    service1LabelBn: "",
    service2LabelEn: "",
    service2LabelBn: "",
    service3LabelEn: "",
    service3LabelBn: "",
    cta1Label: "",
    cta1LabelBn: "",
    cta2Label: "",
    cta2LabelBn: ""
  },
  aboutSection: {
    visible: false,
    clinicNameEn: "",
    clinicNameBn: "",
    descriptionEn: "",
    descriptionBn: "",
    yearsExperience: 0,
    patientCount: "",
    doctorCount: 0,
    specialties: [],
    specialtiesBn: [],
    affiliations: [],
    affiliationsBn: []
  },
  footerSection: {
    addressEn: "",
    addressBn: "",
    phone: "",
    email: "",
    openingHours: "",
    openingHoursBn: "",
    copyrightText: "",
    copyrightTextBn: "",
    socialLinks: []
  },
  emergencyContacts: [],
  testimonialsSection: {
    heading: "",
    testimonials: []
  },
  gallerySection: {
    heading: "",
    photos: []
  },
  faqsSection: {
    heading: "",
    faqs: []
  },
  doctorContentOverrides: {}
};
function mergeConfigPatch(base, patch) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const current = merged[key];
    if (value && typeof value === "object" && !Array.isArray(value) && current && typeof current === "object" && !Array.isArray(current)) {
      merged[key] = { ...current, ...value };
    } else {
      merged[key] = value;
    }
  }
  return merged;
}
function withSiteConfigDefaults(config) {
  var _a, _b, _c, _d, _e, _f, _g;
  return {
    ...EMPTY_SITE_CONFIG,
    ...config,
    heroSection: {
      ...EMPTY_SITE_CONFIG.heroSection,
      ...(config == null ? void 0 : config.heroSection) ?? {}
    },
    aboutSection: {
      ...EMPTY_SITE_CONFIG.aboutSection,
      ...(config == null ? void 0 : config.aboutSection) ?? {},
      specialties: Array.isArray((_a = config == null ? void 0 : config.aboutSection) == null ? void 0 : _a.specialties) ? config.aboutSection.specialties : [],
      specialtiesBn: Array.isArray((_b = config == null ? void 0 : config.aboutSection) == null ? void 0 : _b.specialtiesBn) ? config.aboutSection.specialtiesBn : [],
      affiliations: Array.isArray((_c = config == null ? void 0 : config.aboutSection) == null ? void 0 : _c.affiliations) ? config.aboutSection.affiliations : [],
      affiliationsBn: Array.isArray((_d = config == null ? void 0 : config.aboutSection) == null ? void 0 : _d.affiliationsBn) ? config.aboutSection.affiliationsBn : []
    },
    footerSection: {
      ...EMPTY_SITE_CONFIG.footerSection,
      ...(config == null ? void 0 : config.footerSection) ?? {}
    },
    emergencyContacts: Array.isArray(config == null ? void 0 : config.emergencyContacts) ? config.emergencyContacts : EMPTY_SITE_CONFIG.emergencyContacts,
    testimonialsSection: {
      ...EMPTY_SITE_CONFIG.testimonialsSection,
      ...(config == null ? void 0 : config.testimonialsSection) ?? {},
      testimonials: Array.isArray((_e = config == null ? void 0 : config.testimonialsSection) == null ? void 0 : _e.testimonials) ? config.testimonialsSection.testimonials : EMPTY_SITE_CONFIG.testimonialsSection.testimonials
    },
    gallerySection: {
      ...EMPTY_SITE_CONFIG.gallerySection,
      ...(config == null ? void 0 : config.gallerySection) ?? {},
      photos: Array.isArray((_f = config == null ? void 0 : config.gallerySection) == null ? void 0 : _f.photos) ? config.gallerySection.photos : EMPTY_SITE_CONFIG.gallerySection.photos
    },
    faqsSection: {
      ...EMPTY_SITE_CONFIG.faqsSection,
      ...(config == null ? void 0 : config.faqsSection) ?? {},
      faqs: Array.isArray((_g = config == null ? void 0 : config.faqsSection) == null ? void 0 : _g.faqs) ? config.faqsSection.faqs : EMPTY_SITE_CONFIG.faqsSection.faqs
    },
    doctorContentOverrides: (config == null ? void 0 : config.doctorContentOverrides) ?? {}
  };
}
function useSiteConfig() {
  const queryClient = useQueryClient();
  const [saveStatus, setSaveStatus] = reactExports.useState("idle");
  const pendingPatch = reactExports.useRef({});
  const saveWaiters = reactExports.useRef([]);
  const saveTimer = reactExports.useRef(null);
  const saveQueue = reactExports.useRef(Promise.resolve());
  const mounted = reactExports.useRef(true);
  const {
    data: loadedConfig,
    isLoading,
    isError,
    error
  } = useQuery({
    queryKey: ["siteConfig"],
    queryFn: () => landingService.getSiteConfig()
  });
  const config = withSiteConfigDefaults(loadedConfig ?? null);
  const configRef = reactExports.useRef(config);
  configRef.current = config;
  const flushSaves = reactExports.useCallback(() => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const patch = pendingPatch.current;
    if (Object.keys(patch).length === 0) return;
    pendingPatch.current = {};
    const waiters = saveWaiters.current.splice(0);
    if (mounted.current) setSaveStatus("saving");
    saveQueue.current = saveQueue.current.then(async () => {
      try {
        await landingService.updateSiteConfig(patch);
        waiters.forEach(({ resolve }) => resolve());
        if (Object.keys(pendingPatch.current).length === 0) {
          await queryClient.invalidateQueries({ queryKey: ["siteConfig"] });
          if (mounted.current) setSaveStatus("saved");
        }
      } catch (saveError) {
        pendingPatch.current = mergeConfigPatch(patch, pendingPatch.current);
        waiters.forEach(({ reject }) => reject(saveError));
        if (mounted.current) {
          setSaveStatus("error");
          ue.error(
            `Could not save front-page content: ${saveError instanceof Error ? saveError.message : "Please try again."}`
          );
        }
      }
    });
  }, [queryClient]);
  reactExports.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      flushSaves();
    };
  }, [flushSaves]);
  const scheduleSave = reactExports.useCallback((patch) => {
    pendingPatch.current = mergeConfigPatch(pendingPatch.current, patch);
    const cached = queryClient.getQueryData(["siteConfig"]);
    queryClient.setQueryData(
      ["siteConfig"],
      mergeConfigPatch(cached ?? configRef.current, patch)
    );
    if (mounted.current) setSaveStatus("pending");
    const promise = new Promise((resolve, reject) => {
      saveWaiters.current.push({ resolve, reject });
    });
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flushSaves, 500);
    return promise;
  }, [flushSaves, queryClient]);
  const updateHero = reactExports.useCallback(
    (hero) => {
      void scheduleSave({ heroSection: hero }).catch(() => void 0);
    },
    [scheduleSave]
  );
  const updateAbout = reactExports.useCallback(
    (about) => {
      void scheduleSave({ aboutSection: about }).catch(() => void 0);
    },
    [scheduleSave]
  );
  const updateFooter = reactExports.useCallback(
    (footer) => {
      void scheduleSave({ footerSection: footer }).catch(() => void 0);
    },
    [scheduleSave]
  );
  const updateEmergencyContacts = reactExports.useCallback(
    (contacts) => {
      void scheduleSave({ emergencyContacts: contacts }).catch(() => void 0);
    },
    [scheduleSave]
  );
  const updateTestimonials = reactExports.useCallback(
    (section) => scheduleSave({ testimonialsSection: section }),
    [scheduleSave]
  );
  const updateGallery = reactExports.useCallback(
    (section) => scheduleSave({ gallerySection: section }),
    [scheduleSave]
  );
  const updateFAQs = reactExports.useCallback(
    (section) => scheduleSave({ faqsSection: section }),
    [scheduleSave]
  );
  const resetSection = reactExports.useCallback(
    async (section) => {
      try {
        const defaults = await landingService.getDefaultSiteConfig();
        await scheduleSave({ [section]: defaults[section] });
      } catch (resetError) {
        ue.error(resetError instanceof Error ? resetError.message : "Could not load default content.");
      }
    },
    [scheduleSave]
  );
  return {
    config,
    updateHero,
    updateAbout,
    updateFooter,
    updateEmergencyContacts,
    updateTestimonials,
    updateGallery,
    updateFAQs,
    resetSection,
    isLoading,
    isError,
    error,
    saveStatus,
    isSaving: saveStatus === "pending" || saveStatus === "saving"
  };
}
function StarRating({
  value,
  onChange
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-0.5", children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      onClick: () => onChange == null ? void 0 : onChange(n),
      className: `transition-colors ${onChange ? "cursor-pointer hover:scale-110" : "cursor-default"}`,
      "aria-label": `Rate ${n} stars`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Star,
        {
          className: `w-4 h-4 ${n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`
        }
      )
    },
    n
  )) });
}
const emptyForm = {
  patientName: "",
  patientNameBn: "",
  displayName: "",
  isAnonymous: false,
  quote: "",
  quoteBn: "",
  rating: 5,
  date: "",
  consentStatus: "not_requested",
  consentMethod: "",
  consentAt: "",
  internalNotes: ""
};
function TestimonialsSection({
  isAdmin
}) {
  const { language } = useLanguage();
  const {
    config,
    updateTestimonials,
    isSaving
  } = useSiteConfig();
  const { heading } = config.testimonialsSection;
  const [editHeading, setEditHeading] = reactExports.useState(false);
  const [headingDraft, setHeadingDraft] = reactExports.useState(heading);
  const [headingDraftBn, setHeadingDraftBn] = reactExports.useState(config.testimonialsSection.headingBn ?? "");
  const [dialogOpen, setDialogOpen] = reactExports.useState(false);
  const [editId, setEditId] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState(emptyForm);
  const [databaseTestimonials, setDatabaseTestimonials] = reactExports.useState([]);
  const [databaseLoading, setDatabaseLoading] = reactExports.useState(false);
  const [databaseError, setDatabaseError] = reactExports.useState("");
  const [summary, setSummary] = reactExports.useState({});
  const [statusTab, setStatusTab] = reactExports.useState("");
  const [search, setSearch] = reactExports.useState("");
  const [testimonialSaving, setTestimonialSaving] = reactExports.useState(false);
  const [page, setPage] = reactExports.useState(1);
  const [total, setTotal] = reactExports.useState(0);
  const [debouncedSearch, setDebouncedSearch] = reactExports.useState("");
  const loadRequestRef = reactExports.useRef(0);
  reactExports.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const loadTestimonials = reactExports.useCallback(async () => {
    const requestId = ++loadRequestRef.current;
    setDatabaseLoading(true);
    setDatabaseError("");
    try {
      if (isAdmin) {
        const result = await testimonialService.adminList(page, statusTab, debouncedSearch);
        if (requestId !== loadRequestRef.current) return;
        setDatabaseTestimonials(result.items);
        setTotal(result.total);
        try {
          const summaryResult = await testimonialService.summary();
          if (requestId === loadRequestRef.current) setSummary(summaryResult);
        } catch {
        }
      } else {
        const publicTestimonials = await testimonialService.publicList();
        if (requestId !== loadRequestRef.current) return;
        setDatabaseTestimonials(publicTestimonials);
      }
    } catch (loadError) {
      if (requestId !== loadRequestRef.current) return;
      setDatabaseError(loadError instanceof Error ? loadError.message : "Could not load testimonials.");
    } finally {
      if (requestId === loadRequestRef.current) setDatabaseLoading(false);
    }
  }, [isAdmin, statusTab, debouncedSearch, page]);
  reactExports.useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);
  reactExports.useEffect(() => {
    setHeadingDraft(heading);
  }, [heading]);
  reactExports.useEffect(() => {
    setHeadingDraftBn(config.testimonialsSection.headingBn ?? "");
  }, [config.testimonialsSection.headingBn]);
  reactExports.useCallback(
    async (list) => {
      await loadTestimonials();
    },
    [loadTestimonials]
  );
  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };
  const openEdit = (t) => {
    const adminTestimonial = t;
    setEditId(t.id);
    setForm({
      patientName: t.patientName,
      patientNameBn: t.patientNameBn ?? "",
      displayName: t.patientName,
      isAnonymous: false,
      quote: t.quote,
      quoteBn: t.quoteBn ?? "",
      rating: t.rating,
      date: t.date || "",
      consentStatus: adminTestimonial.consentStatus ?? "not_requested",
      consentMethod: "",
      consentAt: "",
      internalNotes: ""
    });
    setDialogOpen(true);
  };
  const handleSave = async () => {
    if (!form.patientName.trim() || !form.quote.trim()) {
      ue.error("Name and quote are required.");
      return;
    }
    setTestimonialSaving(true);
    if (editId) {
      try {
        await testimonialService.update({
          id: Number(editId),
          patientName: form.patientName,
          patientNameBn: form.patientNameBn,
          display_name: form.displayName,
          is_anonymous: form.isAnonymous,
          consent_status: form.consentStatus,
          consent_method: form.consentMethod,
          consent_at: form.consentAt,
          internal_notes: form.internalNotes,
          quote: form.quote,
          quoteBn: form.quoteBn,
          rating: form.rating,
          date: form.date
        });
        await loadTestimonials();
        ue.success("Testimonial updated.");
      } catch (saveError) {
        ue.error(
          saveError instanceof Error ? `Could not update testimonial: ${saveError.message}` : "Could not update testimonial."
        );
        return;
      } finally {
        setTestimonialSaving(false);
      }
    } else {
      try {
        await testimonialService.create({
          patientName: form.patientName,
          patientNameBn: form.patientNameBn,
          display_name: form.displayName,
          is_anonymous: form.isAnonymous,
          consent_status: form.consentStatus,
          consent_method: form.consentMethod,
          consent_at: form.consentAt,
          internal_notes: form.internalNotes,
          quote: form.quote,
          quoteBn: form.quoteBn,
          rating: form.rating,
          date: form.date,
          status: "draft"
        });
        await loadTestimonials();
        ue.success("Testimonial added.");
      } catch (saveError) {
        ue.error(
          saveError instanceof Error ? `Could not add testimonial: ${saveError.message}` : "Could not add testimonial."
        );
        return;
      } finally {
        setTestimonialSaving(false);
      }
    }
    setDialogOpen(false);
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Move this testimonial to trash?")) return;
    try {
      await testimonialService.remove(Number(id));
      await loadTestimonials();
      ue.success("Testimonial moved to trash.");
    } catch (saveError) {
      ue.error(
        saveError instanceof Error ? `Could not remove testimonial: ${saveError.message}` : "Could not remove testimonial."
      );
    }
  };
  const saveHeading = async () => {
    const h = headingDraft.trim();
    try {
      await updateTestimonials({ heading: h, headingBn: headingDraftBn.trim() });
      setEditHeading(false);
      ue.success("Heading updated.");
    } catch (saveError) {
      ue.error(
        saveError instanceof Error ? `Could not update heading: ${saveError.message}` : "Could not update heading."
      );
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      id: "testimonials",
      className: "py-16 px-4 sm:px-6 bg-blue-50/40 border-y border-blue-100",
      "data-ocid": "testimonials.section",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-6xl mx-auto", children: [
          databaseLoading && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4 text-sm text-muted-foreground", role: "status", children: "Loading testimonials from the server…" }),
          databaseError && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mb-4 text-sm text-destructive", role: "alert", children: [
            "Could not load saved testimonials",
            `: ${databaseError}`
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.5 },
              className: "mb-10",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3 mb-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquareQuote, { className: "w-5 h-5 text-amber-600" }) }),
                    editHeading ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Input,
                        {
                          value: headingDraft,
                          onChange: (e) => setHeadingDraft(e.target.value),
                          className: "text-lg font-bold h-9 w-64",
                          "data-ocid": "testimonials.heading.input",
                          autoFocus: true
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Input,
                        {
                          value: headingDraftBn,
                          onChange: (e) => setHeadingDraftBn(e.target.value),
                          className: "h-9 w-64",
                          style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" },
                          "aria-label": "Bangla testimonial heading",
                          lang: "bn"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Button,
                        {
                          size: "sm",
                          onClick: saveHeading,
                          disabled: isSaving || testimonialSaving,
                          "data-ocid": "testimonials.heading.save_button",
                          children: "Save"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Button,
                        {
                          size: "sm",
                          variant: "ghost",
                          onClick: () => setEditHeading(false),
                          children: "Cancel"
                        }
                      )
                    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                      (isAdmin || language === "en") && /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-2xl font-bold text-foreground", children: heading }),
                      isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            setHeadingDraft(heading);
                            setEditHeading(true);
                          },
                          className: "p-1 rounded hover:bg-muted transition-colors",
                          "aria-label": "Edit heading",
                          "data-ocid": "testimonials.heading.edit_button",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "w-3.5 h-3.5 text-muted-foreground" })
                        }
                      )
                    ] })
                  ] }),
                  isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Button,
                    {
                      size: "sm",
                      onClick: openAdd,
                      className: "gap-1.5",
                      "data-ocid": "testimonials.add_button",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
                        "Add Testimonial"
                      ]
                    }
                  ),
                  !isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      size: "sm",
                      onClick: () => {
                        window.location.href = "/reviews";
                      },
                      className: "gap-1.5",
                      "data-ocid": "testimonials.write_review_button",
                      children: language === "bn" ? "রিভিউ লিখুন" : "Write a Review"
                    }
                  )
                ] }),
                language === "bn" && config.testimonialsSection.headingBn && !editHeading && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-lg text-foreground", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }, children: config.testimonialsSection.headingBn }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm", children: databaseTestimonials.length > 0 ? "Real feedback from our patients." : "" })
              ]
            }
          ),
          isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7", children: [
              ["All", "total", ""],
              ["Pending", "pending", "pending"],
              ["Published", "published", "published"],
              ["Approved", "approved", "approved"],
              ["Draft", "draft", "draft"],
              ["Rejected", "rejected", "rejected"],
              ["Archived", "archived", "archived"],
              ["Trash", "trashed", "trashed"]
            ].map(([label, key, status]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setStatusTab(status), className: `rounded-lg border p-3 text-left ${statusTab === status ? "border-primary bg-primary/5" : ""}`, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-muted-foreground", children: label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg font-bold", children: summary[key] ?? 0 })
            ] }, label)) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: search, onChange: (event) => setSearch(event.target.value), "aria-label": "Search testimonials", placeholder: "Search name or feedback" })
          ] }),
          databaseTestimonials.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "text-center py-16 text-muted-foreground",
              "data-ocid": "testimonials.empty_state",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquareQuote, { className: "w-10 h-10 mx-auto mb-3 opacity-30" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: "No testimonials yet." }),
                isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", className: "mt-4", onClick: openAdd, children: "Add First Testimonial" })
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5", children: databaseTestimonials.map((t, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            motion.div,
            {
              initial: { opacity: 0, y: 16 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.4, delay: idx * 0.07 },
              "data-ocid": `testimonials.item.${idx + 1}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "h-full border border-amber-100 shadow-sm hover:shadow-md transition-shadow", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-5 flex flex-col h-full", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(StarRating, { value: t.rating }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("blockquote", { className: `mt-3 text-sm text-foreground/80 leading-relaxed flex-1 italic ${isAdmin || language === "en" ? "" : "hidden"}`, children: [
                  "“",
                  t.quote,
                  "”"
                ] }),
                t.quoteBn && (isAdmin || language === "bn") && /* @__PURE__ */ jsxRuntimeExports.jsx("blockquote", { className: "mt-2 text-sm text-foreground/80 leading-relaxed", lang: "bn", style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }, children: t.quoteBn }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex items-center justify-between", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground", children: isAdmin || language === "en" ? t.patientName : t.patientNameBn || t.patientName }),
                    t.patientNameBn && (isAdmin || language === "bn") && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", lang: "bn", children: t.patientNameBn }),
                    t.date && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: new Date(t.date).toLocaleDateString("en-BD", {
                      year: "numeric",
                      month: "short"
                    }) })
                  ] }),
                  isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1", children: [
                    t.status === "draft" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void testimonialService.status(Number(t.id), "submit_review").then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not submit.")), className: "px-2 py-1 rounded text-xs border", "aria-label": "Submit testimonial for review", children: "Submit" }),
                    t.status === "pending" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void testimonialService.status(Number(t.id), "approve").then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not approve.")), className: "px-2 py-1 rounded text-xs border", "aria-label": "Approve testimonial", children: "Approve" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
                        const reason = window.prompt("Rejection reason");
                        if (reason) void testimonialService.status(Number(t.id), "reject", reason).then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not reject."));
                      }, className: "px-2 py-1 rounded text-xs border", "aria-label": "Reject testimonial", children: "Reject" })
                    ] }),
                    t.status === "approved" && !t.isPublished && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void testimonialService.status(Number(t.id), "publish").then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not publish.")), className: "px-2 py-1 rounded text-xs border", "aria-label": "Publish testimonial", children: "Publish" }),
                    t.status === "approved" && t.isPublished && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void testimonialService.status(Number(t.id), "unpublish").then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not unpublish.")), className: "px-2 py-1 rounded text-xs border", "aria-label": "Unpublish testimonial", children: "Unpublish" }),
                    t.status === "approved" && t.isPublished && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void testimonialService.status(Number(t.id), "archive").then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not archive.")), className: "px-2 py-1 rounded text-xs border", "aria-label": "Archive testimonial", children: "Archive" }),
                    t.status === "trashed" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void testimonialService.restore(Number(t.id)).then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not restore.")), className: "px-2 py-1 rounded text-xs border", "aria-label": "Restore testimonial", children: "Restore" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
                        if (window.confirm("Permanently delete this testimonial? This cannot be undone.")) void testimonialService.permanentDelete(Number(t.id)).then(loadTestimonials).catch((e) => ue.error(e instanceof Error ? e.message : "Could not permanently delete."));
                      }, className: "px-2 py-1 rounded text-xs border border-destructive text-destructive", "aria-label": "Permanently delete testimonial", children: "Delete permanently" })
                    ] }),
                    t.status !== "trashed" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => openEdit(t),
                          className: "p-1.5 rounded hover:bg-muted transition-colors",
                          "aria-label": "Edit",
                          "data-ocid": `testimonials.edit_button.${idx + 1}`,
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(SquarePen, { className: "w-3.5 h-3.5 text-primary" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleDelete(t.id),
                          className: "p-1.5 rounded hover:bg-destructive/10 transition-colors",
                          "aria-label": "Delete",
                          "data-ocid": `testimonials.delete_button.${idx + 1}`,
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5 text-destructive" })
                        }
                      )
                    ] })
                  ] })
                ] })
              ] }) })
            },
            t.id
          )) }),
          isAdmin && total > 24 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-5 flex items-center justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: page <= 1, onClick: () => setPage((current) => Math.max(1, current - 1)), children: "Previous" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-muted-foreground", children: [
              "Page ",
              page,
              " of ",
              Math.ceil(total / 24)
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", disabled: page >= Math.ceil(total / 24), onClick: () => setPage((current) => current + 1), children: "Next" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Dialog,
          {
            open: dialogOpen,
            onOpenChange: (v) => !v && setDialogOpen(false),
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md", "data-ocid": "testimonials.dialog", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: editId ? "Edit Testimonial" : "Add Testimonial" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 pt-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-name", children: "Patient Name *" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      id: "t-name",
                      value: form.patientName,
                      onChange: (e) => setForm((f) => ({ ...f, patientName: e.target.value })),
                      placeholder: "e.g. Rahim Uddin",
                      "data-ocid": "testimonials.name.input"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-name-bn", children: "Patient Name (Bangla)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      id: "t-name-bn",
                      value: form.patientNameBn,
                      onChange: (e) => setForm((f) => ({ ...f, patientNameBn: e.target.value })),
                      lang: "bn",
                      style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }
                    }
                  )
                ] }),
                isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-display-name", children: "Public display name" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "t-display-name", value: form.displayName, onChange: (event) => setForm((f) => ({ ...f, displayName: event.target.value })) })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: form.isAnonymous, onChange: (event) => setForm((f) => ({ ...f, isAnonymous: event.target.checked })) }),
                    'Display as "Verified Patient"'
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-quote", children: "Quote *" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Textarea,
                    {
                      id: "t-quote",
                      value: form.quote,
                      onChange: (e) => setForm((f) => ({ ...f, quote: e.target.value })),
                      placeholder: "Patient's feedback...",
                      rows: 3,
                      "data-ocid": "testimonials.quote.textarea"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-quote-bn", children: "Quote (Bangla)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Textarea,
                    {
                      id: "t-quote-bn",
                      value: form.quoteBn,
                      onChange: (e) => setForm((f) => ({ ...f, quoteBn: e.target.value })),
                      rows: 3,
                      lang: "bn",
                      style: { fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Rating" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    StarRating,
                    {
                      value: form.rating,
                      onChange: (v) => setForm((f) => ({ ...f, rating: v }))
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-date", children: "Date (optional)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      id: "t-date",
                      type: "date",
                      value: form.date,
                      onChange: (e) => setForm((f) => ({ ...f, date: e.target.value })),
                      "data-ocid": "testimonials.date.input"
                    }
                  )
                ] }),
                isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-consent", children: "Consent status" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "t-consent", value: form.consentStatus, onChange: (event) => setForm((f) => ({ ...f, consentStatus: event.target.value })), className: "h-10 w-full rounded-md border bg-background px-3 text-sm", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "not_requested", children: "Not requested" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "pending", children: "Pending" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "granted", children: "Granted" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "withdrawn", children: "Withdrawn" })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-consent-method", children: "Consent method" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "t-consent-method", value: form.consentMethod, onChange: (event) => setForm((f) => ({ ...f, consentMethod: event.target.value })), placeholder: "In person, signed form, phone" })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-consent-at", children: "Consent date" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "t-consent-at", type: "datetime-local", value: form.consentAt, onChange: (event) => setForm((f) => ({ ...f, consentAt: event.target.value })) })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "t-notes", children: "Internal notes" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "t-notes", value: form.internalNotes, onChange: (event) => setForm((f) => ({ ...f, internalNotes: event.target.value })), rows: 2 })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      variant: "outline",
                      className: "flex-1",
                      onClick: () => setDialogOpen(false),
                      "data-ocid": "testimonials.cancel_button",
                      children: "Cancel"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      className: "flex-1",
                      onClick: handleSave,
                      disabled: isSaving,
                      "data-ocid": "testimonials.submit_button",
                      children: editId ? "Save Changes" : "Add Testimonial"
                    }
                  )
                ] })
              ] })
            ] })
          }
        )
      ]
    }
  );
}
export {
  AboutPresentation as A,
  HeroPresentation as H,
  Image as I,
  MessageSquareQuote as M,
  SquarePen as S,
  TestimonialsSection as T,
  AdminVideoLibrary as a,
  AdminFrontPagePanel as b,
  normalizeHeroSection as n,
  runHeroDestination as r,
  useSiteConfig as u
};
