import { h as createLucideIcon, ag as useLanguage, r as reactExports, j as jsxRuntimeExports, z as LoaderCircle, E as Building2, B as Button, n as Stethoscope, e as Badge, i as CalendarDays, O as Card, Q as CardContent, U as Users, A as ShieldCheck } from "./index-BYaEngZ7.js";
import { a as normalizeClinicPage, H as HomepageFooter, p as publicContentService } from "./HomepageFooter-B1scy8NF.js";
import { d as doctorProfileService } from "./doctorProfiles-CfqbruGo.js";
import { M as MapPin } from "./map-pin-7YSFizIN.js";
import { S as Sparkles } from "./sparkles-DRCN-rHK.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
];
const ArrowRight = createLucideIcon("arrow-right", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
      key: "c3ymky"
    }
  ],
  [
    "path",
    {
      d: "M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66",
      key: "4oyue0"
    }
  ],
  ["path", { d: "m18 15-2-2", key: "60u0ii" }],
  ["path", { d: "m15 18-2-2", key: "6p76be" }]
];
const HeartHandshake = createLucideIcon("heart-handshake", __iconNode);
const sectionIcons = {
  introduction: Building2,
  story: Sparkles,
  mission_vision_values: ShieldCheck,
  services: Stethoscope,
  facilities: Building2,
  patient_care: HeartHandshake,
  expectations: Users,
  team: Users,
  location_contact: MapPin
};
function text(language, en, bn, fallback = "") {
  return (language === "bn" ? bn : en) || fallback;
}
function ClinicSection({
  section,
  language,
  images
}) {
  if (!section.visible) return null;
  const heading = text(language, section.headingEn, section.headingBn);
  const description = text(
    language,
    section.descriptionEn,
    section.descriptionBn
  );
  const sectionImages = section.galleryImageIds.map((id) => images.find((image) => image.id === id)).filter((image) => Boolean(image));
  const Icon = sectionIcons[section.type];
  if (!heading && !description && section.items.length === 0 && sectionImages.length === 0) {
    return null;
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "px-4 py-12 sm:px-6 sm:py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-8 max-w-3xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-4 flex size-11 items-center justify-center rounded-2xl bg-teal-100 text-teal-700", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "size-5", "aria-hidden": "true" }) }),
      heading && /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl", children: heading }),
      description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-4 text-base leading-8 text-slate-600", children: description })
    ] }),
    section.items.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-5 md:grid-cols-2 lg:grid-cols-3", children: section.items.map((item, index) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      Card,
      {
        className: "rounded-3xl border-sky-100 shadow-[0_18px_45px_-28px_rgba(15,55,72,.45)]",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-xl font-bold text-slate-900", children: text(language, item.headingEn, item.headingBn) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-sm leading-7 text-slate-600", children: text(language, item.descriptionEn, item.descriptionBn) })
        ] })
      },
      `${section.type}-${index}`
    )) }),
    sectionImages.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3", children: sectionImages.map((image) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "figure",
      {
        className: "overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-[0_18px_45px_-28px_rgba(15,55,72,.45)]",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: image.image_url ?? image.thumbnail_url ?? "",
              alt: image.alt_text || image.caption || image.title,
              className: "aspect-[4/3] w-full object-cover",
              onError: (event) => {
                event.currentTarget.style.display = "none";
              }
            }
          ),
          (image.caption || image.caption_bn) && /* @__PURE__ */ jsxRuntimeExports.jsx("figcaption", { className: "p-4 text-sm text-slate-600", children: text(language, image.caption, image.caption_bn) })
        ]
      },
      image.id
    )) })
  ] }) });
}
function ClinicPage({
  previewContent,
  previewImages
} = {}) {
  const { language } = useLanguage();
  const [page, setPage] = reactExports.useState(
    previewContent ?? null
  );
  const [images, setImages] = reactExports.useState(
    previewImages ?? []
  );
  const [doctors, setDoctors] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [error, setError] = reactExports.useState("");
  reactExports.useEffect(() => {
    if (previewContent) {
      let active2 = true;
      setPage(normalizeClinicPage(previewContent));
      setImages(previewImages ?? []);
      void doctorProfileService.publicList().then((result) => {
        if (active2) setDoctors(result.doctors);
      }).catch((loadError) => {
        if (active2) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load the medical team."
          );
        }
      });
      setLoading(false);
      return () => {
        active2 = false;
      };
    }
    let active = true;
    const load = async () => {
      var _a;
      try {
        const result = await publicContentService.loadClinicPage();
        if (!active) return;
        setPage(result.page ? normalizeClinicPage(result.page) : null);
        const ids = Array.from(
          new Set(
            (((_a = result.page) == null ? void 0 : _a.sections) ?? []).flatMap(
              (section) => section.galleryImageIds
            )
          )
        );
        const [galleryResult, doctorResult] = await Promise.all([
          ids.length > 0 ? publicContentService.selectedGalleryImages(ids) : Promise.resolve({ images: [] }),
          doctorProfileService.publicList()
        ]);
        if (!active) return;
        setImages(galleryResult.images);
        setDoctors(doctorResult.doctors);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load the clinic page."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [previewContent, previewImages]);
  const visibleSections = reactExports.useMemo(
    () => (page == null ? void 0 : page.sections.filter((section) => section.visible)) ?? [],
    [page]
  );
  const teamSection = visibleSections.find(
    (section) => section.type === "team"
  );
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "flex min-h-[60vh] items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      LoaderCircle,
      {
        className: "size-8 animate-spin text-teal-700",
        "aria-label": "Loading clinic page"
      }
    ) });
  }
  if (error) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "mx-auto max-w-3xl px-4 py-20 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "p",
      {
        role: "alert",
        className: "rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700",
        children: error
      }
    ) });
  }
  if (!(page == null ? void 0 : page.visible)) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "mx-auto max-w-3xl px-4 py-20 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Building2,
        {
          className: "mx-auto size-12 text-teal-700",
          "aria-hidden": "true"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-5 font-display text-3xl font-bold text-slate-900", children: "Clinic information is not published yet" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, className: "mt-6 rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/", children: "Return to homepage" }) })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "min-h-screen bg-white text-slate-900", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "border-b border-sky-100 bg-white/95", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "a",
        {
          href: "/",
          className: "flex items-center gap-2 font-display font-bold text-slate-900",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex size-9 items-center justify-center rounded-xl bg-teal-700 text-white", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "size-5", "aria-hidden": "true" }) }),
            "Dr. Arman Kabir's Care"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, variant: "outline", className: "rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/Appointments", children: "Appointments" }) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "relative overflow-hidden bg-gradient-to-br from-white via-sky-50 to-teal-50 px-4 py-16 sm:px-6 sm:py-24", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "absolute -right-24 -top-24 size-80 rounded-full border border-teal-100 bg-teal-100/30",
          "aria-hidden": "true"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative mx-auto max-w-6xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { className: "bg-white text-teal-700 shadow-sm", children: "Our Clinic" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-6 max-w-4xl font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl", children: text(language, page.pageTitleEn, page.pageTitleBn) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-6 max-w-3xl text-lg leading-8 text-slate-600", children: text(language, page.introEn, page.introBn) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, size: "lg", className: "mt-8 rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "/Appointments", className: "gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "size-4", "aria-hidden": "true" }),
          "Book an appointment",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "size-4", "aria-hidden": "true" })
        ] }) })
      ] })
    ] }),
    visibleSections.map((section) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      ClinicSection,
      {
        section,
        language,
        images
      },
      section.type
    )),
    teamSection && doctors.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "bg-sky-50/70 px-4 py-12 sm:px-6 sm:py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-3xl font-bold text-slate-900", children: text(language, teamSection.headingEn, teamSection.headingBn) || "Medical Team" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-8 grid gap-5 md:grid-cols-2", children: doctors.map((doctor) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        Card,
        {
          className: "rounded-3xl border-sky-100 bg-white shadow-sm",
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "flex gap-5 p-6", children: [
            doctor.photograph_url ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "img",
              {
                src: doctor.photograph_url,
                alt: doctor.name,
                className: "size-20 rounded-2xl object-cover"
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex size-20 items-center justify-center rounded-2xl bg-teal-100 text-teal-700", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "size-7", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-xl font-bold text-slate-900", children: doctor.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-teal-700", children: doctor.designation || doctor.specialty }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, variant: "link", className: "mt-2 px-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: `/doctors/${encodeURIComponent(doctor.slug)}`, children: "View profile" }) })
            ] })
          ] })
        },
        doctor.id ?? doctor.slug
      )) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "bg-slate-900 px-4 py-14 text-white sm:px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold uppercase tracking-[0.16em] text-teal-300", children: "Appointments" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mt-2 font-display text-3xl font-bold", children: "Schedule your visit" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          asChild: true,
          size: "lg",
          variant: "secondary",
          className: "rounded-full",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/Appointments", children: "Go to appointment booking" })
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HomepageFooter,
      {
        onLoginClick: () => {
          window.location.href = "/login";
        },
        onAdminLoginClick: () => {
          window.location.href = "/login?portal=admin";
        },
        isAdmin: false,
        onEmergencyClick: () => void 0
      }
    )
  ] });
}
const ClinicPage$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: ClinicPage
}, Symbol.toStringTag, { value: "Module" }));
export {
  ArrowRight as A,
  ClinicPage as C,
  ClinicPage$1 as a
};
