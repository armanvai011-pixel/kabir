import { j as jsxRuntimeExports, av as Earth, O as Card, P as CardHeader, ak as CardTitle, Q as CardContent } from "./index-CetHNE9Z.js";
import { u as useSiteConfig, b as Images, M as MessageSquareQuote, a as AdminFrontPagePanel, A as AdminVideoLibrary, G as GallerySection, T as TestimonialsSection } from "./TestimonialsSection-CjpG7pxk.js";
import { V as Video } from "./video-BxntpCX0.js";
import "./textarea-DeLQGr9A.js";
import "./heart-pulse-DlioRTCn.js";
import "./phone-BRyJkc1V.js";
import "./plus-C29YreP9.js";
import "./pencil-CRuXS75S.js";
import "./rotate-ccw-aLjdjvVn.js";
import "./circle-plus-DA-DL8Fq.js";
import "./alert-C6zUfC1f.js";
import "./learningVideos-C1ujQ8zP.js";
import "./trash-2-BpBkUbic.js";
import "./chevron-left-BDfw1bpe.js";
function ContentAdminDashboard() {
  const {
    config,
    updateHero,
    updateAbout,
    updateFooter,
    updateEmergencyContacts,
    updateFAQs,
    resetSection,
    saveStatus,
    isLoading,
    isError
  } = useSiteConfig();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "Content Admin" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold tracking-tight sm:text-3xl", children: "Website Content Management" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-3xl text-sm text-muted-foreground", children: "Manage approved public website content. Clinical records, staff management, billing, and system settings are not available in this workspace." })
    ] }),
    isLoading && /* @__PURE__ */ jsxRuntimeExports.jsx("output", { "aria-live": "polite", className: "text-sm text-muted-foreground", children: "Loading website content…" }),
    isError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "alert", className: "text-sm text-destructive", children: "Could not load website content. Existing saved content has not been changed." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4", children: [
      { title: "Homepage sections", icon: Earth },
      { title: "Educational videos", icon: Video },
      { title: "Website gallery", icon: Images },
      { title: "Testimonials", icon: MessageSquareQuote }
    ].map(({ title, icon: Icon }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "flex-row items-center gap-3 space-y-0 pb-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "size-5 text-primary", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-sm", children: title })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "text-xs text-muted-foreground", children: "Edit public-facing website content using the existing content tools." })
    ] }, title)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { "aria-label": "Homepage sections", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      AdminFrontPagePanel,
      {
        config,
        updateHero,
        updateAbout,
        updateFooter,
        updateEmergencyContacts,
        updateFAQs,
        resetSection,
        saveStatus,
        allowPasswordChange: false
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { "aria-label": "Educational videos", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminVideoLibrary, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "gallery", "aria-label": "Website gallery", children: /* @__PURE__ */ jsxRuntimeExports.jsx(GallerySection, { isAdmin: true }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "testimonials", "aria-label": "Website testimonials", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TestimonialsSection, { isAdmin: true }) })
  ] });
}
export {
  ContentAdminDashboard as default
};
