import { g as get, p as post, ag as useLanguage, r as reactExports, j as jsxRuntimeExports, n as Stethoscope, a1 as TriangleAlert, i as CalendarDays, ah as BookOpen, A as ShieldCheck, D as Dialog, t as DialogContent, v as DialogHeader, w as DialogTitle, B as Button } from "./index-CSvNBA-O.js";
import { f as footerService } from "./footer-Jk9x8bGy.js";
import { M as MapPin } from "./map-pin-5RW5a9sz.js";
import { P as Phone } from "./phone-tLoNMoGB.js";
import { M as Mail } from "./mail-CR26qUfb.js";
import { C as Clock } from "./clock-B9eCWAn2.js";
const EMPTY_ABOUT_CONTENT = {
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
  affiliationsBn: [],
  homepageGalleryVisible: false,
  homepageGalleryImageIds: []
};
function normalizeAboutContent(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const text = (field) => typeof source[field] === "string" ? source[field] : "";
  const list = (field) => {
    var _a;
    return Array.isArray(source[field]) ? Array.from(
      new Set(
        ((_a = source[field]) == null ? void 0 : _a.filter(
          (item) => typeof item === "string" && item.trim() !== ""
        ).map((item) => item.trim())) ?? []
      )
    ) : [];
  };
  const integer = (field) => typeof source[field] === "number" && Number.isInteger(source[field]) ? source[field] : 0;
  return {
    visible: source.visible === true,
    clinicNameEn: text("clinicNameEn"),
    clinicNameBn: text("clinicNameBn"),
    descriptionEn: text("descriptionEn"),
    descriptionBn: text("descriptionBn"),
    yearsExperience: Math.max(0, Math.min(100, integer("yearsExperience"))),
    patientCount: text("patientCount"),
    doctorCount: Math.max(0, Math.min(1e3, integer("doctorCount"))),
    specialties: list("specialties"),
    specialtiesBn: list("specialtiesBn"),
    affiliations: list("affiliations"),
    affiliationsBn: list("affiliationsBn"),
    homepageGalleryVisible: source.homepageGalleryVisible === true,
    homepageGalleryImageIds: Array.isArray(source.homepageGalleryImageIds) ? Array.from(new Set(source.homepageGalleryImageIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 6) : []
  };
}
const CLINIC_SECTION_TYPES = [
  "introduction",
  "story",
  "mission_vision_values",
  "services",
  "facilities",
  "patient_care",
  "expectations",
  "team",
  "location_contact"
];
function createEmptyClinicSection(type) {
  return {
    type,
    visible: false,
    headingEn: "",
    headingBn: "",
    descriptionEn: "",
    descriptionBn: "",
    galleryImageIds: [],
    items: []
  };
}
function normalizeClinicPage(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const allowedTypes = new Set(CLINIC_SECTION_TYPES);
  const sections = Array.isArray(source.sections) ? source.sections.filter(
    (section) => Boolean(section && typeof section === "object" && allowedTypes.has(section.type))
  ).map((section) => ({
    ...section,
    visible: section.visible === true,
    headingEn: typeof section.headingEn === "string" ? section.headingEn : "",
    headingBn: typeof section.headingBn === "string" ? section.headingBn : "",
    descriptionEn: typeof section.descriptionEn === "string" ? section.descriptionEn : "",
    descriptionBn: typeof section.descriptionBn === "string" ? section.descriptionBn : "",
    galleryImageIds: Array.isArray(section.galleryImageIds) ? Array.from(new Set(section.galleryImageIds.filter((id) => Number.isInteger(id)))) : [],
    items: Array.isArray(section.items) ? section.items.map((item, index) => ({
      id: typeof item.id === "string" ? item.id : `restored-${section.type}-${index}`,
      headingEn: typeof item.headingEn === "string" ? item.headingEn : "",
      headingBn: typeof item.headingBn === "string" ? item.headingBn : "",
      descriptionEn: typeof item.descriptionEn === "string" ? item.descriptionEn : "",
      descriptionBn: typeof item.descriptionBn === "string" ? item.descriptionBn : ""
    })) : []
  })) : [];
  const completeSections = CLINIC_SECTION_TYPES.map(
    (type) => sections.find((section) => section.type === type) ?? createEmptyClinicSection(type)
  );
  return {
    visible: source.visible === true,
    pageTitleEn: typeof source.pageTitleEn === "string" ? source.pageTitleEn : "",
    pageTitleBn: typeof source.pageTitleBn === "string" ? source.pageTitleBn : "",
    introEn: typeof source.introEn === "string" ? source.introEn : "",
    introBn: typeof source.introBn === "string" ? source.introBn : "",
    homepageVisible: source.homepageVisible === true,
    homepageHeadingEn: typeof source.homepageHeadingEn === "string" ? source.homepageHeadingEn : "",
    homepageHeadingBn: typeof source.homepageHeadingBn === "string" ? source.homepageHeadingBn : "",
    homepageDescriptionEn: typeof source.homepageDescriptionEn === "string" ? source.homepageDescriptionEn : "",
    homepageDescriptionBn: typeof source.homepageDescriptionBn === "string" ? source.homepageDescriptionBn : "",
    homepageSectionTypes: Array.isArray(source.homepageSectionTypes) ? Array.from(new Set(source.homepageSectionTypes.filter((type) => allowedTypes.has(type)))) : [],
    homepageGalleryImageIds: Array.isArray(source.homepageGalleryImageIds) ? Array.from(new Set(source.homepageGalleryImageIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 6) : [],
    sections: completeSections
  };
}
const EMPTY_CLINIC_PAGE = {
  visible: false,
  pageTitleEn: "",
  pageTitleBn: "",
  introEn: "",
  introBn: "",
  homepageVisible: false,
  homepageHeadingEn: "",
  homepageHeadingBn: "",
  homepageDescriptionEn: "",
  homepageDescriptionBn: "",
  homepageSectionTypes: [],
  homepageGalleryImageIds: [],
  sections: CLINIC_SECTION_TYPES.map(createEmptyClinicSection)
};
const publicContentService = {
  loadAbout: () => get(
    "/content/about.php"
  ),
  loadClinicPage: () => get("/content/clinic-page.php"),
  aboutAdmin: () => get("/content/about-admin.php"),
  saveAboutDraft: (content, revision) => post(
    "/content/about-admin.php",
    { action: "save_draft", content, revision }
  ),
  publishAbout: (revision) => post("/content/about-admin.php", { action: "publish", revision }),
  restoreAboutVersion: (versionId, revision) => post("/content/about-admin.php", {
    action: "restore",
    version_id: versionId,
    revision
  }),
  clinicAdmin: () => get("/content/clinic-page-admin.php"),
  saveClinicDraft: (content, revision) => post(
    "/content/clinic-page-admin.php",
    { action: "save_draft", content, revision }
  ),
  publishClinic: (revision) => post("/content/clinic-page-admin.php", { action: "publish", revision }),
  restoreClinicVersion: (versionId, revision) => post(
    "/content/clinic-page-admin.php",
    { action: "restore", version_id: versionId, revision }
  ),
  publishedGalleryImages: () => get("/clinic-gallery/admin-list.php", {
    page: 1,
    limit: 100,
    status: "published",
    sort: "custom"
  }),
  selectedGalleryImages: (ids) => get("/content/gallery-selection.php", {
    ids: ids.join(",")
  })
};
function HomepageFooter({ onLoginClick, onAdminLoginClick, isAdmin, onEmergencyClick }) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const { language } = useLanguage();
  const [footer, setFooter] = reactExports.useState(null);
  const [privacyOpen, setPrivacyOpen] = reactExports.useState(false);
  reactExports.useEffect(() => {
    let active = true;
    footerService.getPublic().then((value) => {
      if (active) setFooter(value);
    }).catch(() => {
      if (active) setFooter(null);
    });
    return () => {
      active = false;
    };
  }, []);
  if (!(footer == null ? void 0 : footer.config)) return null;
  const config = footer.config;
  const enabled = (value) => value === true || value === 1 || value === void 0;
  const bn = language === "bn";
  const clinicName = bn ? ((_a = config.clinic_name_bn) == null ? void 0 : _a.trim()) || config.clinic_name_en : config.clinic_name_en;
  const description = bn ? ((_b = config.description_bn) == null ? void 0 : _b.trim()) || config.description_en : config.description_en;
  const address = bn ? ((_c = config.address_bn) == null ? void 0 : _c.trim()) || config.address_en : config.address_en;
  const opening = bn ? ((_d = config.opening_hours_bn) == null ? void 0 : _d.trim()) || config.opening_hours_en : config.opening_hours_en;
  const themeClass = config.theme === "blue" ? "bg-blue-950" : config.theme === "navy" ? "bg-slate-950" : "bg-slate-800";
  const year = config.copyright_year_mode === "manual" && config.copyright_year_manual ? config.copyright_year_manual : (/* @__PURE__ */ new Date()).getFullYear();
  const copyright = bn ? ((_e = config.copyright_text_bn) == null ? void 0 : _e.trim()) || config.copyright_text_en : config.copyright_text_en;
  const followQuickLink = (url) => {
    var _a2;
    if (url === "__emergency_whatsapp") onEmergencyClick();
    else if (url === "__staff_login") onLoginClick();
    else if (url === "__admin_login") onAdminLoginClick();
    else if (url.startsWith("#")) (_a2 = document.querySelector(url)) == null ? void 0 : _a2.scrollIntoView({ behavior: "smooth" });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("footer", { className: `${themeClass} relative px-4 pb-6 pt-12 text-white sm:px-6`, "data-ocid": "landing.footer.section", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-8 grid grid-cols-1 gap-10 lg:grid-cols-2", children: [
        enabled(config.show_clinic) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 flex items-center gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-5 w-5" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-bold", children: clinicName })
          ] }),
          description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4 max-w-sm text-sm text-slate-300", children: description })
        ] }),
        enabled(config.show_contact) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-sm text-slate-300", children: [
          address && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-4 w-4 shrink-0 text-blue-400" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: address })
          ] }),
          config.phone && /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "flex items-center gap-2 hover:text-white", href: `tel:${config.phone}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Phone, { className: "h-4 w-4 text-blue-400" }),
            config.phone
          ] }),
          config.email && /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "flex items-center gap-2 hover:text-white", href: `mailto:${config.email}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Mail, { className: "h-4 w-4 text-blue-400" }),
            config.email
          ] })
        ] }),
        enabled(config.show_opening_hours) && enabled(config.opening_hours_enabled) && opening && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm text-slate-300", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-4 w-4 text-blue-400" }),
          opening
        ] }),
        enabled(config.show_social) && footer.social_links.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-3", children: footer.social_links.filter((link) => Boolean(link.is_enabled)).map((link) => /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: link.url, target: "_blank", rel: "noopener noreferrer", className: "text-sm text-blue-300 hover:text-white", children: link.label }, link.id)) }),
        enabled(config.show_quick_links) && footer.quick_links.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mb-4 font-semibold", children: "Quick Links" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: footer.quick_links.filter((link) => Boolean(link.is_enabled)).map((link) => {
            var _a2, _b2;
            return link.url.startsWith("__") || link.url.startsWith("#") ? /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => followQuickLink(link.url), className: "flex items-center gap-2 py-1 text-left text-sm text-slate-300 hover:text-white", children: [
              link.url.includes("emergency") ? /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-3.5 w-3.5 text-red-400" }) : link.url.includes("appointment") ? /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "h-3.5 w-3.5 text-blue-400" }) : link.url.includes("classroom") ? /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "h-3.5 w-3.5 text-blue-400" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-3.5 w-3.5 text-blue-400" }),
              bn ? ((_a2 = link.label_bn) == null ? void 0 : _a2.trim()) || link.label_en : link.label_en
            ] }, link.id) : /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: link.url, target: link.target, rel: link.target === "_blank" ? "noopener noreferrer" : void 0, className: "py-1 text-sm text-slate-300 hover:text-white", children: bn ? ((_b2 = link.label_bn) == null ? void 0 : _b2.trim()) || link.label_en : link.label_en }, link.id);
          }) })
        ] })
      ] }),
      enabled(config.show_copyright) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-between gap-3 border-t border-slate-700 pt-5 sm:flex-row", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-center text-xs text-slate-400", children: [
          "© ",
          year,
          " ",
          copyright
        ] }),
        enabled(config.show_privacy) && enabled(config.privacy_visible) && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setPrivacyOpen(true), className: "text-xs text-slate-400 underline hover:text-slate-200", children: bn ? ((_f = config.privacy_title_bn) == null ? void 0 : _f.trim()) || config.privacy_title_en : config.privacy_title_en })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: privacyOpen, onOpenChange: setPrivacyOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: bn ? ((_g = config.privacy_title_bn) == null ? void 0 : _g.trim()) || config.privacy_title_en : config.privacy_title_en }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "whitespace-pre-wrap text-sm text-muted-foreground", children: bn ? ((_h = config.privacy_content_bn) == null ? void 0 : _h.trim()) || config.privacy_content_en : config.privacy_content_en }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => setPrivacyOpen(false), className: "mt-4 w-full", children: "Close" })
    ] }) })
  ] });
}
export {
  EMPTY_ABOUT_CONTENT as E,
  HomepageFooter as H,
  normalizeClinicPage as a,
  EMPTY_CLINIC_PAGE as b,
  normalizeAboutContent as n,
  publicContentService as p
};
