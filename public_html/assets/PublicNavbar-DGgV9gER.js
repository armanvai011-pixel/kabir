import { r as reactExports, ag as useLanguage, j as jsxRuntimeExports, n as Stethoscope, i as CalendarDays, a1 as TriangleAlert, A as ShieldCheck, X, ap as Menu, m as motion } from "./index-BC_tv6R8.js";
import { p as publicNavigationService } from "./publicNavigation-DTzOwvUb.js";
import { A as AnimatePresence } from "./index-COcD5nMa.js";
const fallbackItems = [
  { menu_key: "home", label_en: "Home", label_bn: "হোম", destination_type: "section", destination_value: "top", display_order: 1, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "about", label_en: "About the Clinic", label_bn: "ক্লিনিক সম্পর্কে", destination_type: "internal", destination_value: "/clinic", display_order: 2, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "doctors", label_en: "Our Doctors", label_bn: "আমাদের ডাক্তারবৃন্দ", destination_type: "section", destination_value: "doctors-section", display_order: 3, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "chambers", label_en: "Chambers", label_bn: "চেম্বার", destination_type: "section", destination_value: "chamber", display_order: 4, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "appointments", label_en: "Appointments", label_bn: "অ্যাপয়েন্টমেন্ট", destination_type: "section", destination_value: "appointments", display_order: 5, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "education", label_en: "Patient Education", label_bn: "রোগী শিক্ষা", destination_type: "section", destination_value: "patient-education", display_order: 6, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "classroom", label_en: "Classroom", label_bn: "ক্লাসরুম", destination_type: "section", destination_value: "classroom", display_order: 7, is_active: 1, show_desktop: 1, show_mobile: 1 },
  { menu_key: "contact", label_en: "Contact / Emergency", label_bn: "যোগাযোগ / জরুরি", destination_type: "section", destination_value: "contact-emergency", display_order: 8, is_active: 1, show_desktop: 1, show_mobile: 1 }
];
function usePublicNavigation() {
  const [items, setItems] = reactExports.useState([]);
  const [settings, setSettings] = reactExports.useState(null);
  const [itemsLoading, setItemsLoading] = reactExports.useState(true);
  const [settingsLoading, setSettingsLoading] = reactExports.useState(true);
  const [itemsError, setItemsError] = reactExports.useState("");
  const [settingsError, setSettingsError] = reactExports.useState("");
  reactExports.useEffect(() => {
    let active = true;
    if (new URLSearchParams(window.location.search).get("nav_preview") === "1") {
      try {
        const preview = JSON.parse(sessionStorage.getItem("publicNavigationDraftPreview") ?? "null");
        if (preview) {
          setItems(Array.isArray(preview.items) ? preview.items : []);
          setSettings(preview.settings ?? null);
          setItemsLoading(false);
          setSettingsLoading(false);
          return () => {
            active = false;
          };
        }
      } catch {
      }
    }
    void publicNavigationService.list().then((menu) => {
      if (!active) return;
      setItems(Array.isArray(menu.items) ? menu.items : []);
      setItemsError("");
    }).catch((cause) => {
      if (!active) return;
      setItems(fallbackItems);
      setItemsError("Could not load the configured navigation.");
    }).finally(() => {
      if (active) setItemsLoading(false);
    });
    void publicNavigationService.settings().then((action) => {
      if (!active) return;
      setSettings(action.settings);
      setSettingsError("");
    }).catch((cause) => {
      if (!active) return;
      setSettings(null);
      setSettingsError("Could not load navigation actions.");
    }).finally(() => {
      if (active) setSettingsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const loading = itemsLoading || settingsLoading;
  const error = [itemsError, settingsError].filter(Boolean).join(" ");
  return { items, settings, loading, itemsLoading, settingsLoading, error };
}
function isSafeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
function isSafeInternalUrl(value) {
  return /^\/(?!\/)/.test(value) || /^#[a-zA-Z][a-zA-Z0-9_-]*$/.test(value);
}
function navigateToSection(sectionId) {
  const id = sectionId.replace(/^#/, "");
  if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id)) return false;
  const target = document.getElementById(id);
  if (!target) return false;
  const header = document.querySelector("header");
  const offset = (header == null ? void 0 : header.getBoundingClientRect().height) ?? 64;
  const top = window.scrollY + target.getBoundingClientRect().top - offset;
  window.history.pushState(null, "", `#${id}`);
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  return true;
}
function navigatePublicDestination(item) {
  const value = item.destination_value.trim();
  if (item.destination_type === "external") {
    if (isSafeExternalUrl(value)) window.open(value, "_blank", "noopener,noreferrer");
    return;
  }
  if (item.destination_type === "internal") {
    if (isSafeInternalUrl(value)) {
      if (value.startsWith("#")) navigateToSection(value);
      else window.location.assign(value);
    }
    return;
  }
  navigateToSection(value);
}
function navigateActionUrl(type, settings) {
  if (!settings) return;
  const key = type === "appointment" ? "appointment_url" : type === "staff" ? "staff_login_url" : "admin_login_url";
  const value = settings[key].trim();
  if (!value) return;
  if (value.startsWith("#")) {
    navigateToSection(value);
  } else if (isSafeInternalUrl(value)) {
    window.location.assign(value);
  } else if (isSafeExternalUrl(value)) {
    window.open(value, "_blank", "noopener,noreferrer");
  }
}
function emergencyTelephoneUrl(phone) {
  const normalized = phone.trim();
  return /^\+?[0-9]{7,20}$/.test(normalized) ? `tel:${normalized}` : null;
}
function whatsappUrl(value) {
  const digits = value.replace(/[^0-9]/g, "");
  return /^\d{7,20}$/.test(digits) ? `https://wa.me/${digits}` : null;
}
function PublicNavbar({ onStaffLogin, onAdminLogin, onEmergency }) {
  const { language } = useLanguage();
  const { items, settings, loading } = usePublicNavigation();
  const [open, setOpen] = reactExports.useState(false);
  const menuButtonRef = reactExports.useRef(null);
  const mobileMenuRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (window.location.hash) {
      const timer = window.setTimeout(() => navigateToSection(window.location.hash), 100);
      return () => window.clearTimeout(timer);
    }
  }, []);
  reactExports.useEffect(() => {
    var _a, _b;
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    (_b = (_a = mobileMenuRef.current) == null ? void 0 : _a.querySelector("button")) == null ? void 0 : _b.focus();
    const onKeyDown = (event) => {
      var _a2;
      if (event.key === "Escape") {
        setOpen(false);
        (_a2 = menuButtonRef.current) == null ? void 0 : _a2.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  const desktopItems = items.filter((item) => item.is_active && Boolean(Number(item.show_desktop)));
  const mobileItems = items.filter((item) => item.is_active && Boolean(Number(item.show_mobile)));
  const label = (item) => language === "bn" ? item.label_bn : item.label_en;
  const goTo = (item) => {
    setOpen(false);
    navigatePublicDestination(item);
  };
  const appointmentAction = () => {
    setOpen(false);
    if (settings == null ? void 0 : settings.appointment_url) navigateActionUrl("appointment", settings);
  };
  const staffAction = () => {
    setOpen(false);
    if (settings == null ? void 0 : settings.staff_login_url) navigateActionUrl("staff", settings);
    else onStaffLogin();
  };
  const adminAction = () => {
    setOpen(false);
    if (settings == null ? void 0 : settings.admin_login_url) navigateActionUrl("admin", settings);
    else onAdminLogin();
  };
  const emergencyAction = () => {
    setOpen(false);
    const phoneUrl = emergencyTelephoneUrl((settings == null ? void 0 : settings.emergency_phone) ?? "");
    const whatsAppUrl = whatsappUrl((settings == null ? void 0 : settings.emergency_whatsapp) ?? "");
    if (whatsAppUrl) window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
    else if (phoneUrl) window.location.href = phoneUrl;
    else onEmergency();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "sticky top-0 z-50 border-b border-border bg-background/95 shadow-sm backdrop-blur", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => navigateToSection("top"), className: "flex min-w-0 items-center gap-2 text-left", "aria-label": "Return to homepage", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-5 w-5 text-primary-foreground" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden truncate font-display text-sm font-bold text-foreground sm:block", children: "Dr. Arman Kabir's Care" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "hidden items-center gap-0.5 md:flex", "aria-label": "Public navigation", children: loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Loading…" }) : desktopItems.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => goTo(item), className: "whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:px-2.5 lg:text-sm", children: label(item) }, item.menu_key)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex shrink-0 items-center gap-1.5", children: [
        (settings == null ? void 0 : settings.appointment_enabled) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: appointmentAction, className: "hidden items-center gap-1 rounded-lg bg-primary px-2.5 py-2 text-xs font-semibold text-primary-foreground sm:flex lg:px-3", "data-ocid": "public.appointment.button", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "h-4 w-4" }),
          language === "bn" ? settings.appointment_label_bn : settings.appointment_label_en
        ] }),
        (settings == null ? void 0 : settings.emergency_enabled) && (settings.emergency_phone || settings.emergency_whatsapp) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: emergencyAction, className: "hidden items-center gap-1 rounded-lg border border-destructive/30 px-2 py-2 text-xs font-semibold text-destructive lg:flex", "data-ocid": "public.emergency.button", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-4 w-4" }),
          language === "bn" ? settings.emergency_label_bn : settings.emergency_label_en
        ] }),
        (settings == null ? void 0 : settings.staff_login_enabled) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: staffAction, className: "hidden items-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold lg:flex", "data-ocid": "public.staff.button", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-4 w-4" }),
          language === "bn" ? settings.staff_login_label_bn : settings.staff_login_label_en
        ] }),
        (settings == null ? void 0 : settings.admin_login_enabled) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: adminAction, className: "hidden items-center gap-1 rounded-lg border border-amber-300 px-2 py-2 text-xs font-semibold text-amber-700 lg:flex", "data-ocid": "public.admin.button", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-4 w-4" }),
          language === "bn" ? settings.admin_login_label_bn : settings.admin_login_label_en
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { ref: menuButtonRef, type: "button", className: "min-h-11 min-w-11 rounded-lg p-2 hover:bg-accent md:hidden", "aria-expanded": open, "aria-controls": "mobile-public-navigation", "aria-label": open ? "Close navigation menu" : "Open navigation menu", onClick: () => setOpen((value) => !value), children: open ? /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-5 w-5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Menu, { className: "h-5 w-5" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.nav, { ref: mobileMenuRef, id: "mobile-public-navigation", initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: "auto" }, exit: { opacity: 0, height: 0 }, className: "max-h-[70vh] overflow-y-auto border-t border-border bg-background px-4 pb-4 md:hidden", "aria-label": "Mobile public navigation", children: [
      mobileItems.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => goTo(item), className: "block w-full border-b border-border/60 py-3 text-left text-sm font-medium", children: label(item) }, item.menu_key)),
      (settings == null ? void 0 : settings.appointment_enabled) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: appointmentAction, className: "mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "h-4 w-4" }),
        language === "bn" ? settings.appointment_label_bn : settings.appointment_label_en
      ] }),
      (settings == null ? void 0 : settings.emergency_enabled) && (settings.emergency_phone || settings.emergency_whatsapp) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: emergencyAction, className: "mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-destructive/30 px-4 py-3 text-sm font-bold text-destructive", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-4 w-4" }),
        language === "bn" ? settings.emergency_label_bn : settings.emergency_label_en
      ] }),
      (settings == null ? void 0 : settings.staff_login_enabled) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: staffAction, className: "mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-bold", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Stethoscope, { className: "h-4 w-4" }),
        language === "bn" ? settings.staff_login_label_bn : settings.staff_login_label_en
      ] }),
      (settings == null ? void 0 : settings.admin_login_enabled) && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: adminAction, className: "mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-amber-300 px-4 py-3 text-sm font-bold text-amber-700", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-4 w-4" }),
        language === "bn" ? settings.admin_login_label_bn : settings.admin_login_label_en
      ] })
    ] }) })
  ] });
}
export {
  PublicNavbar as P
};
