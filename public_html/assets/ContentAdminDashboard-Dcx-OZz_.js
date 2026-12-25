import { h as createLucideIcon, p as post, g as get, aw as uploadWithProgress, ag as useLanguage, r as reactExports, j as jsxRuntimeExports, z as LoaderCircle, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, B as Button, e as Badge, L as Label, I as Input, u as ue, m as motion, R as RefreshCw, am as Upload, X, D as Dialog, t as DialogContent, v as DialogHeader, w as DialogTitle, ae as DialogDescription, x as DialogFooter, a8 as useAdminAuth, ax as Earth } from "./index-BC_tv6R8.js";
import { A as AboutPresentation, u as useSiteConfig, I as Image$1, M as MessageSquareQuote, b as AdminFrontPagePanel, a as AdminVideoLibrary, T as TestimonialsSection } from "./TestimonialsSection-CecL5MAX.js";
import { T as Textarea } from "./textarea-CopLPqzr.js";
import { E as EMPTY_ABOUT_CONTENT, n as normalizeAboutContent, p as publicContentService, a as normalizeClinicPage, b as EMPTY_CLINIC_PAGE } from "./HomepageFooter-CCkCGDgu.js";
import { S as Save } from "./save-DzaAx-EN.js";
import { E as Eye } from "./eye-ByGxrGi-.js";
import { S as Send } from "./send-DAdijzoe.js";
import { C as ClinicPage } from "./ClinicPage-D3ceZzzn.js";
import { A as Alert, a as AlertDescription } from "./alert-C9hGOY7D.js";
import { P as Pencil, C as ChevronRight } from "./pencil-CKzNCA9j.js";
import { T as Trash2 } from "./trash-2-DB2WslGr.js";
import { C as ChevronLeft } from "./chevron-left-B27NzxmM.js";
import { P as Plus } from "./plus-CVedOPij.js";
import { V as Video } from "./learningVideos-BDzQUTGV.js";
import "./heart-pulse-DljBXQ06.js";
import "./phone-CyqOn3cL.js";
import "./rotate-ccw-Cv9zX80A.js";
import "./circle-plus-ByA4B-Ra.js";
import "./testimonials-DVAPSHjv.js";
import "./footer-BNSVbk06.js";
import "./map-pin-BIV5c8bj.js";
import "./mail-BfE4nCIa.js";
import "./clock-DvBPfaaL.js";
import "./doctorProfiles-Ncg2Q3B1.js";
import "./sparkles-CmneCSuF.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
];
const ArrowDown = createLucideIcon("arrow-down", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
];
const ArrowUp = createLucideIcon("arrow-up", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M18 22H4a2 2 0 0 1-2-2V6", key: "pblm9e" }],
  ["path", { d: "m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18", key: "nf6bnh" }],
  ["circle", { cx: "12", cy: "8", r: "2", key: "1822b1" }],
  ["rect", { width: "16", height: "16", x: "6", y: "2", rx: "2", key: "12espp" }]
];
const Images = createLucideIcon("images", __iconNode);
const clinicGalleryService = {
  async listPublic(page = 1, categoryId) {
    return get("/clinic-gallery/public-list.php", { page, limit: 24, category_id: categoryId });
  },
  async listAdmin(filters = {}) {
    return get("/clinic-gallery/admin-list.php", { limit: 24, sort: "custom", ...filters });
  },
  async categories() {
    const result = await get("/clinic-gallery/categories.php");
    return result.categories;
  },
  async statistics() {
    return get("/clinic-gallery/statistics.php");
  },
  async upload(file, categoryId, onProgress) {
    const data = new FormData();
    data.append("file", file);
    if (categoryId !== null) data.append("category_id", String(categoryId));
    return uploadWithProgress("/clinic-gallery/upload.php", data, onProgress);
  },
  async update(image) {
    await post("/clinic-gallery/update.php", image);
  },
  async replace(id, file, onProgress) {
    const data = new FormData();
    data.append("id", String(id));
    data.append("file", file);
    await uploadWithProgress("/clinic-gallery/replace.php", data, onProgress);
  },
  async remove(id) {
    await post("/clinic-gallery/delete.php", { id });
  },
  async bulk(action, ids, confirm = false) {
    await post("/clinic-gallery/bulk.php", { action, ids, confirm });
  },
  async reorder(ids) {
    await post("/clinic-gallery/reorder.php", { ids });
  },
  async saveCategory(category) {
    await post("/clinic-gallery/category-save.php", category);
  },
  async deleteCategory(id) {
    await post("/clinic-gallery/category-delete.php", { id });
  },
  async migrateLegacy() {
    return post("/clinic-gallery/legacy-migrate.php", {});
  },
  async inspectOrphans() {
    const result = await get("/clinic-gallery/orphans.php");
    return result.files;
  },
  async cleanupOrphans(paths) {
    const result = await post("/clinic-gallery/orphans.php", { confirm: true, paths });
    return result.deleted;
  }
};
function cloneAbout(content) {
  return {
    ...content,
    specialties: [...content.specialties],
    specialtiesBn: [...content.specialtiesBn],
    affiliations: [...content.affiliations],
    affiliationsBn: [...content.affiliationsBn]
  };
}
function AboutContentAdmin() {
  const { language } = useLanguage();
  const [draft, setDraft] = reactExports.useState(EMPTY_ABOUT_CONTENT);
  const [document, setDocument] = reactExports.useState(null);
  const [published, setPublished] = reactExports.useState(null);
  const [versions, setVersions] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [saving, setSaving] = reactExports.useState(false);
  const [publishing, setPublishing] = reactExports.useState(false);
  const [preview, setPreview] = reactExports.useState(false);
  const [selectedVersion, setSelectedVersion] = reactExports.useState(null);
  const [restoring, setRestoring] = reactExports.useState(false);
  const [galleryImages, setGalleryImages] = reactExports.useState([]);
  reactExports.useEffect(() => {
    let active = true;
    const load = async () => {
      var _a, _b;
      try {
        const [adminResult, publicResult, galleryResult] = await Promise.all([
          publicContentService.aboutAdmin(),
          publicContentService.loadAbout(),
          clinicGalleryService.listAdmin({ page: 1, limit: 100, status: "published", sort: "custom" })
        ]);
        if (!active) return;
        setDocument(adminResult.draft);
        setPublished(adminResult.published);
        setVersions(adminResult.versions);
        setGalleryImages(galleryResult.images);
        setDraft(
          cloneAbout(
            normalizeAboutContent(
              ((_a = adminResult.draft) == null ? void 0 : _a.content) ?? ((_b = adminResult.published) == null ? void 0 : _b.content) ?? publicResult.about ?? EMPTY_ABOUT_CONTENT
            )
          )
        );
      } catch (error) {
        if (active) {
          ue.error(
            error instanceof Error ? error.message : "Could not load About content."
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
  }, []);
  const update = (patch) => setDraft((current) => ({ ...current, ...patch }));
  const saveDraft = async () => {
    if (saving || publishing) return;
    setSaving(true);
    try {
      const result = await publicContentService.saveAboutDraft(
        draft,
        document == null ? void 0 : document.revision
      );
      setDocument(result.draft);
      const normalized = normalizeAboutContent(result.draft.content);
      setDraft(cloneAbout(normalized));
      ue.success("About draft saved.");
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not save About draft."
      );
    } finally {
      setSaving(false);
    }
  };
  const restoreVersion = async (version) => {
    if (restoring || saving || publishing) return;
    if (!window.confirm(
      `Restore About version ${version.version_number} into the draft? The published section will not change.`
    ))
      return;
    setRestoring(true);
    try {
      const result = await publicContentService.restoreAboutVersion(
        version.id,
        (document == null ? void 0 : document.revision) ?? 0
      );
      setDocument(result.draft);
      setDraft(cloneAbout(normalizeAboutContent(result.draft.content)));
      setSelectedVersion(null);
      ue.success(`Version ${version.version_number} restored as a draft.`);
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not restore About version."
      );
    } finally {
      setRestoring(false);
    }
  };
  const publish = async () => {
    if (saving || publishing) return;
    if (!document) {
      ue.error("Save the draft before publishing.");
      return;
    }
    setPublishing(true);
    try {
      const result = await publicContentService.publishAbout(document.revision);
      setPublished(result.published);
      setDocument(result.draft);
      setDraft(cloneAbout(normalizeAboutContent(result.draft.content)));
      const refreshed = await publicContentService.aboutAdmin();
      setPublished(refreshed.published);
      setVersions(refreshed.versions);
      ue.success("About content published.");
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not publish About content."
      );
    } finally {
      setPublishing(false);
    }
  };
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "size-4 animate-spin" }),
      " Loading About editor…"
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.8fr)]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "rounded-3xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Homepage About content" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Drafts are private. Publishing updates only the homepage About section." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => void saveDraft(), disabled: saving, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { className: "mr-2 size-4" }),
            " ",
            saving ? "Saving…" : "Save draft"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              variant: "outline",
              onClick: () => setPreview((value) => !value),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "mr-2 size-4" }),
                " ",
                preview ? "Hide preview" : "Preview draft"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              variant: "secondary",
              onClick: () => void publish(),
              disabled: publishing,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "mr-2 size-4" }),
                " ",
                publishing ? "Publishing…" : "Publish"
              ]
            }
          ),
          published && /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", children: [
            "Published revision ",
            published.revision
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked: draft.visible,
              onChange: (event) => update({ visible: event.target.checked })
            }
          ),
          "Show About on the homepage"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinic name (English)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: draft.clinicNameEn,
                onChange: (event) => update({ clinicNameEn: event.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Clinic name (Bangla)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                lang: "bn",
                value: draft.clinicNameBn,
                onChange: (event) => update({ clinicNameBn: event.target.value })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            TextareaField,
            {
              label: "Description (English)",
              value: draft.descriptionEn,
              onChange: (value) => update({ descriptionEn: value })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            TextareaField,
            {
              label: "Description (Bangla)",
              value: draft.descriptionBn,
              onChange: (value) => update({ descriptionBn: value }),
              lang: "bn"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Years experience" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                type: "number",
                min: 0,
                value: draft.yearsExperience,
                onChange: (event) => update({ yearsExperience: Number(event.target.value) })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Patient count" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                value: draft.patientCount,
                onChange: (event) => update({ patientCount: event.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Doctor count" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                type: "number",
                min: 0,
                value: draft.doctorCount,
                onChange: (event) => update({ doctorCount: Number(event.target.value) })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ListField,
          {
            label: "Specialties (English)",
            values: draft.specialties,
            onChange: (values) => update({ specialties: values })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ListField,
          {
            label: "Specialties (Bangla)",
            values: draft.specialtiesBn,
            onChange: (values) => update({ specialtiesBn: values }),
            lang: "bn"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ListField,
          {
            label: "Affiliations (English)",
            values: draft.affiliations,
            onChange: (values) => update({ affiliations: values })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ListField,
          {
            label: "Affiliations (Bangla)",
            values: draft.affiliationsBn,
            onChange: (values) => update({ affiliationsBn: values }),
            lang: "bn"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 rounded-lg border p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                checked: draft.homepageGalleryVisible === true,
                onChange: (event) => update({ homepageGalleryVisible: event.target.checked })
              }
            ),
            "Show selected clinic photographs in the About section"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Published homepage photographs (maximum 6)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2 sm:grid-cols-6", children: galleryImages.map((image) => {
            const id = Number(image.id);
            const selected = (draft.homepageGalleryImageIds ?? []).includes(id);
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                "aria-pressed": selected,
                onClick: () => update({ homepageGalleryImageIds: selected ? (draft.homepageGalleryImageIds ?? []).filter((item) => item !== id) : [...draft.homepageGalleryImageIds ?? [], id].slice(0, 6) }),
                className: `overflow-hidden rounded-lg border ${selected ? "ring-2 ring-teal-600" : "opacity-70"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: image.thumbnail_url || image.image_url || "", alt: image.alt_text || image.caption || image.title, className: "aspect-square w-full object-cover" })
              },
              String(image.id)
            );
          }) }),
          galleryImages.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published clinic photographs are available." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
      preview && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "rounded-3xl border-teal-200 bg-teal-50/60", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Draft preview" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "-mx-4 overflow-hidden rounded-2xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          AboutPresentation,
          {
            about: draft,
            language,
            preview: true,
            galleryImages: galleryImages.filter((image) => (draft.homepageGalleryImageIds ?? []).includes(Number(image.id)))
          }
        ) }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "rounded-3xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Published versions" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
          versions.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published versions yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2 text-sm", children: versions.map((version) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "li",
            {
              className: "space-y-2 rounded-xl border p-3",
              children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  className: "w-full text-left",
                  onClick: () => setSelectedVersion(version),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
                      "Version ",
                      version.version_number
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-muted-foreground", children: new Date(version.published_at).toLocaleString() })
                  ]
                }
              )
            },
            version.id
          )) }),
          selectedVersion && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold", children: [
              "Version ",
              selectedVersion.version_number,
              " preview"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              AboutPresentation,
              {
                about: normalizeAboutContent(selectedVersion.content),
                language,
                preview: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                size: "sm",
                onClick: () => void restoreVersion(selectedVersion),
                disabled: restoring,
                children: restoring ? "Restoring…" : "Restore as draft"
              }
            )
          ] })
        ] })
      ] })
    ] })
  ] });
}
function TextareaField({
  label,
  value,
  onChange,
  lang
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Textarea,
      {
        rows: 4,
        lang,
        value,
        onChange: (event) => onChange(event.target.value)
      }
    )
  ] });
}
function ListField({
  label,
  values,
  onChange,
  lang
}) {
  const [entry, setEntry] = reactExports.useState("");
  const add = () => {
    const cleaned = entry.trim();
    if (!cleaned) return;
    if (values.some(
      (value) => value.trim().toLocaleLowerCase() === cleaned.toLocaleLowerCase()
    ))
      return;
    onChange([...values, cleaned]);
    setEntry("");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: values.map((value, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        className: "rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs",
        onClick: () => onChange(values.filter((_, itemIndex) => itemIndex !== index)),
        title: "Remove",
        children: [
          value,
          " ×"
        ]
      },
      value
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          lang,
          value: entry,
          onChange: (event) => setEntry(event.target.value),
          onKeyDown: (event) => event.key === "Enter" && add()
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: add, children: "Add" })
    ] })
  ] });
}
const sectionLabels = {
  introduction: "Clinic introduction",
  story: "Our story",
  mission_vision_values: "Mission, vision and values",
  services: "Medical services",
  facilities: "Facilities and environment",
  patient_care: "Patient care approach",
  expectations: "What patients can expect",
  team: "Medical team",
  location_contact: "Location and contact"
};
function clonePage(page) {
  return {
    ...page,
    sections: page.sections.map((section) => ({
      ...section,
      galleryImageIds: [...section.galleryImageIds],
      items: section.items.map((item, index) => ({
        ...item,
        id: item.id ?? `restored-${section.type}-${index}`
      }))
    }))
  };
}
function ClinicPageAdmin() {
  const [draft, setDraft] = reactExports.useState(
    clonePage(EMPTY_CLINIC_PAGE)
  );
  const [document, setDocument] = reactExports.useState(null);
  const [published, setPublished] = reactExports.useState(null);
  const [versions, setVersions] = reactExports.useState([]);
  const [galleryImages, setGalleryImages] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [saving, setSaving] = reactExports.useState(false);
  const [publishing, setPublishing] = reactExports.useState(false);
  const [preview, setPreview] = reactExports.useState(false);
  const [previewTarget, setPreviewTarget] = reactExports.useState("full");
  const [previewLanguage, setPreviewLanguage] = reactExports.useState("en");
  const [previewMobile, setPreviewMobile] = reactExports.useState(false);
  const [selectedVersion, setSelectedVersion] = reactExports.useState(null);
  const [restoring, setRestoring] = reactExports.useState(false);
  reactExports.useEffect(() => {
    let active = true;
    const load = async () => {
      var _a, _b;
      try {
        const [adminResult, galleryResult] = await Promise.all([
          publicContentService.clinicAdmin(),
          publicContentService.publishedGalleryImages()
        ]);
        if (!active) return;
        setDocument(adminResult.draft);
        setPublished(adminResult.published);
        setVersions(adminResult.versions);
        setGalleryImages(galleryResult.images);
        setDraft(
          clonePage(
            normalizeClinicPage(
              ((_a = adminResult.draft) == null ? void 0 : _a.content) ?? ((_b = adminResult.published) == null ? void 0 : _b.content) ?? EMPTY_CLINIC_PAGE
            )
          )
        );
      } catch (error) {
        if (active) {
          ue.error(
            error instanceof Error ? error.message : "Could not load clinic page."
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
  }, []);
  const previewImages = reactExports.useMemo(() => {
    const ids = new Set(
      draft.sections.flatMap((section) => section.galleryImageIds)
    );
    return galleryImages.filter((image) => ids.has(Number(image.id)));
  }, [draft.sections, galleryImages]);
  const updatePage = (patch) => setDraft((current) => ({ ...current, ...patch }));
  const updateSection = (index, patch) => setDraft((current) => ({
    ...current,
    sections: current.sections.map(
      (section, sectionIndex) => sectionIndex === index ? { ...section, ...patch } : section
    )
  }));
  const moveSection = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= draft.sections.length) return;
    setDraft((current) => {
      const sections = [...current.sections];
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return { ...current, sections };
    });
  };
  const saveDraft = async () => {
    if (saving || publishing) return;
    setSaving(true);
    try {
      const result = await publicContentService.saveClinicDraft(
        draft,
        document == null ? void 0 : document.revision
      );
      setDocument(result.draft);
      setDraft(clonePage(normalizeClinicPage(result.draft.content)));
      ue.success("Clinic page draft saved.");
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not save clinic page draft."
      );
    } finally {
      setSaving(false);
    }
  };
  const publish = async () => {
    if (saving || publishing) return;
    if (!document) {
      ue.error("Save the draft before publishing.");
      return;
    }
    setPublishing(true);
    try {
      const result = await publicContentService.publishClinic(
        document.revision
      );
      setPublished(result.published);
      setDocument(result.draft);
      setDraft(clonePage(normalizeClinicPage(result.draft.content)));
      const refreshed = await publicContentService.clinicAdmin();
      setPublished(refreshed.published);
      setVersions(refreshed.versions);
      ue.success("Clinic page published.");
    } catch (error) {
      ue.error(
        error instanceof Error ? error.message : "Could not publish the clinic page."
      );
    } finally {
      setPublishing(false);
    }
  };
  const restoreVersion = async (version) => {
    if (restoring || saving || publishing) return;
    if (!window.confirm(`Restore clinic version ${version.version_number} into the draft? The published page will not change.`)) return;
    setRestoring(true);
    try {
      const result = await publicContentService.restoreClinicVersion(version.id, (document == null ? void 0 : document.revision) ?? 0);
      setDocument(result.draft);
      setDraft(clonePage(normalizeClinicPage(result.draft.content)));
      setSelectedVersion(null);
      ue.success(`Clinic version ${version.version_number} restored as a draft.`);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not restore clinic version.");
    } finally {
      setRestoring(false);
    }
  };
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "size-4 animate-spin" }),
      " Loading clinic page editor…"
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => void saveDraft(), disabled: saving, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { className: "mr-2 size-4" }),
        " ",
        saving ? "Saving…" : "Save draft"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => setPreview((value) => !value), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "mr-2 size-4" }),
        " ",
        preview ? "Hide preview" : "Preview complete page"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          variant: "secondary",
          onClick: () => void publish(),
          disabled: publishing,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "mr-2 size-4" }),
            " ",
            publishing ? "Publishing…" : "Publish"
          ]
        }
      ),
      published && /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", children: [
        "Published revision ",
        published.revision
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 xl:grid-cols-[minmax(320px,.72fr)_minmax(0,1.28fr)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "rounded-3xl", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Page settings" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Publishing this page does not publish About changes." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: draft.visible,
                  onChange: (event) => updatePage({ visible: event.target.checked })
                }
              ),
              "Publish this page when it is published"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: draft.homepageVisible === true,
                  onChange: (event) => updatePage({ homepageVisible: event.target.checked })
                }
              ),
              "Show homepage clinic preview"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Homepage heading (English)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.homepageHeadingEn ?? "", onChange: (event) => updatePage({ homepageHeadingEn: event.target.value }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Homepage heading (Bangla)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: draft.homepageHeadingBn ?? "", onChange: (event) => updatePage({ homepageHeadingBn: event.target.value }) })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Homepage description (English)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 3, value: draft.homepageDescriptionEn ?? "", onChange: (event) => updatePage({ homepageDescriptionEn: event.target.value }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Homepage description (Bangla)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 3, lang: "bn", value: draft.homepageDescriptionBn ?? "", onChange: (event) => updatePage({ homepageDescriptionBn: event.target.value }) })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Page title (English)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Input,
                  {
                    value: draft.pageTitleEn,
                    onChange: (event) => updatePage({ pageTitleEn: event.target.value })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Page title (Bangla)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Input,
                  {
                    lang: "bn",
                    value: draft.pageTitleBn,
                    onChange: (event) => updatePage({ pageTitleBn: event.target.value })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Homepage preview sections" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: ["facilities", "services", "patient_care", "introduction"].map((type) => {
                const checked = (draft.homepageSectionTypes ?? []).includes(type);
                return /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked, onChange: (event) => {
                    const current = draft.homepageSectionTypes ?? [];
                    updatePage({ homepageSectionTypes: event.target.checked ? [...current, type] : current.filter((item) => item !== type) });
                  } }),
                  sectionLabels[type]
                ] }, type);
              }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Homepage published photographs (maximum 6)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: galleryImages.slice(0, 24).map((image) => {
                const id = Number(image.id);
                const checked = (draft.homepageGalleryImageIds ?? []).includes(id);
                return /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-pressed": checked, onClick: () => {
                  const current = draft.homepageGalleryImageIds ?? [];
                  updatePage({ homepageGalleryImageIds: checked ? current.filter((item) => item !== id) : [...current, id].slice(0, 6) });
                }, className: `overflow-hidden rounded-lg border ${checked ? "ring-2 ring-teal-600" : "opacity-70"}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: image.thumbnail_url || image.image_url || "", alt: image.alt_text || image.caption || image.title, className: "aspect-square w-full object-cover" }) }, image.id);
              }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Introduction (English)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Textarea,
                  {
                    rows: 4,
                    value: draft.introEn,
                    onChange: (event) => updatePage({ introEn: event.target.value })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Introduction (Bangla)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Textarea,
                  {
                    rows: 4,
                    lang: "bn",
                    value: draft.introBn,
                    onChange: (event) => updatePage({ introBn: event.target.value })
                  }
                )
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "rounded-3xl", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Published versions" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
            versions.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published versions yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2 text-sm", children: versions.map((version) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { className: "space-y-2 rounded-xl border p-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "w-full text-left", onClick: () => setSelectedVersion(version), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
                "Version ",
                version.version_number
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-muted-foreground", children: new Date(version.published_at).toLocaleString() })
            ] }) }, version.id)) }),
            selectedVersion && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold", children: [
                "Version ",
                selectedVersion.version_number,
                " preview"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ClinicPage,
                {
                  previewContent: normalizeClinicPage(selectedVersion.content),
                  previewImages: galleryImages.filter(
                    (image) => normalizeClinicPage(selectedVersion.content).sections.some((section) => section.galleryImageIds.includes(Number(image.id)))
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", disabled: restoring, onClick: () => void restoreVersion(selectedVersion), children: restoring ? "Restoring…" : "Restore as draft" })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", children: draft.sections.map((section, index) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        SectionEditor,
        {
          section,
          index,
          count: draft.sections.length,
          galleryImages,
          onChange: (patch) => updateSection(index, patch),
          onMove: moveSection
        },
        section.type
      )) })
    ] }),
    preview && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "overflow-hidden rounded-3xl border shadow-lg", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-b bg-muted/40 px-4 py-3 text-sm font-medium", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          previewTarget === "homepage" ? "Homepage preview" : "Complete page preview",
          " · Draft (not published)"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewTarget === "homepage" ? "default" : "outline", onClick: () => setPreviewTarget("homepage"), children: "Homepage" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewTarget === "full" ? "default" : "outline", onClick: () => setPreviewTarget("full"), children: "Full page" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewLanguage === "en" ? "default" : "outline", onClick: () => setPreviewLanguage("en"), children: "English" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewLanguage === "bn" ? "default" : "outline", onClick: () => setPreviewLanguage("bn"), children: "Bangla" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: previewMobile ? "default" : "outline", onClick: () => setPreviewMobile((value) => !value), children: previewMobile ? "Mobile" : "Desktop" })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: previewMobile ? "mx-auto max-w-[390px] overflow-hidden" : "overflow-hidden", children: previewTarget === "full" ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-[75vh] overflow-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ClinicPage, { previewContent: draft, previewImages }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-y border-teal-100 bg-white px-4 py-8 sm:px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl rounded-3xl bg-gradient-to-r from-sky-50 to-teal-50 p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold uppercase tracking-[0.16em] text-teal-700", children: "Inside Our Clinic · Draft" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mt-2 font-display text-2xl font-bold text-slate-900", children: previewLanguage === "bn" ? draft.homepageHeadingBn || draft.homepageHeadingEn || draft.pageTitleBn || draft.pageTitleEn : draft.homepageHeadingEn || draft.homepageHeadingBn || draft.pageTitleEn || draft.pageTitleBn }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-sm leading-7 text-slate-600", children: previewLanguage === "bn" ? draft.homepageDescriptionBn || draft.homepageDescriptionEn || draft.introBn || draft.introEn : draft.homepageDescriptionEn || draft.homepageDescriptionBn || draft.introEn || draft.introBn }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 grid gap-2 sm:grid-cols-3", children: draft.sections.filter((section) => section.visible && (draft.homepageSectionTypes ?? []).includes(section.type)).slice(0, 3).map((section) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-sky-100 bg-white p-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: previewLanguage === "bn" ? section.headingBn || section.headingEn : section.headingEn || section.headingBn }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-slate-500", children: previewLanguage === "bn" ? section.descriptionBn || section.descriptionEn : section.descriptionEn || section.descriptionBn })
        ] }, section.type)) })
      ] }) }) })
    ] })
  ] });
}
function SectionEditor({
  section,
  index,
  count,
  galleryImages,
  onChange,
  onMove
}) {
  const toggleImage = (imageId) => {
    const selected = section.galleryImageIds.includes(imageId);
    onChange({
      galleryImageIds: selected ? section.galleryImageIds.filter((id) => id !== imageId) : [...section.galleryImageIds, imageId]
    });
  };
  const addItem = () => onChange({
    items: [
      ...section.items,
      {
        id: crypto.randomUUID(),
        headingEn: "",
        headingBn: "",
        descriptionEn: "",
        descriptionBn: ""
      }
    ]
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "rounded-3xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: sectionLabels[section.type] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            size: "sm",
            variant: "outline",
            disabled: index === 0,
            onClick: () => onMove(index, -1),
            "aria-label": "Move section up",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUp, { className: "size-4" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            size: "sm",
            variant: "outline",
            disabled: index === count - 1,
            onClick: () => onMove(index, 1),
            "aria-label": "Move section down",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowDown, { className: "size-4" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked: section.visible,
              onChange: (event) => onChange({ visible: event.target.checked })
            }
          ),
          "Visible"
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Heading (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              value: section.headingEn,
              onChange: (event) => onChange({ headingEn: event.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Heading (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              lang: "bn",
              value: section.headingBn,
              onChange: (event) => onChange({ headingBn: event.target.value })
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Description (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              rows: 4,
              value: section.descriptionEn,
              onChange: (event) => onChange({ descriptionEn: event.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Description (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              rows: 4,
              lang: "bn",
              value: section.descriptionBn,
              onChange: (event) => onChange({ descriptionBn: event.target.value })
            }
          )
        ] })
      ] }),
      section.items.map((item, itemIndex) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-muted/20 p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium", children: [
            "Item ",
            itemIndex + 1
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              size: "sm",
              variant: "ghost",
              onClick: () => onChange({
                items: section.items.filter(
                  (_, index2) => index2 !== itemIndex
                )
              }),
              children: "Remove"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              placeholder: "Heading (English)",
              value: item.headingEn,
              onChange: (event) => onChange({
                items: section.items.map(
                  (entry, index2) => index2 === itemIndex ? { ...entry, headingEn: event.target.value } : entry
                )
              })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              lang: "bn",
              placeholder: "Heading (Bangla)",
              value: item.headingBn,
              onChange: (event) => onChange({
                items: section.items.map(
                  (entry, index2) => index2 === itemIndex ? { ...entry, headingBn: event.target.value } : entry
                )
              })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              rows: 3,
              placeholder: "Description (English)",
              value: item.descriptionEn,
              onChange: (event) => onChange({
                items: section.items.map(
                  (entry, index2) => index2 === itemIndex ? { ...entry, descriptionEn: event.target.value } : entry
                )
              })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              rows: 3,
              lang: "bn",
              placeholder: "Description (Bangla)",
              value: item.descriptionBn,
              onChange: (event) => onChange({
                items: section.items.map(
                  (entry, index2) => index2 === itemIndex ? { ...entry, descriptionBn: event.target.value } : entry
                )
              })
            }
          )
        ] })
      ] }, item.id)),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: addItem, children: "Add item" }),
      galleryImages.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Published gallery photographs" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 sm:grid-cols-2", children: galleryImages.map((image) => {
          const imageId = Number(image.id);
          const selected = section.galleryImageIds.includes(imageId);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "label",
            {
              className: `flex cursor-pointer items-center gap-3 rounded-xl border p-2 ${selected ? "border-teal-500 bg-teal-50" : ""}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: selected,
                    onChange: () => toggleImage(imageId)
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "img",
                  {
                    src: image.thumbnail_url ?? image.image_url ?? "",
                    alt: "",
                    className: "size-14 rounded-lg object-cover"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block truncate font-medium", children: image.title || image.caption }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block truncate text-muted-foreground", children: image.alt_text })
                ] })
              ]
            },
            image.id
          );
        }) })
      ] })
    ] })
  ] });
}
const EMPTY_STATS = {
  total_images: 0,
  published_images: 0,
  draft_images: 0,
  featured_images: 0,
  storage_bytes: 0
};
const DEFAULT_UPLOAD_LIMITS = {
  file_size_bytes: 10 * 1024 * 1024,
  max_dimension: 1e4,
  max_pixels: 2e7
};
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function imageDimensions(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file is not a readable image."));
    };
    image.src = url;
  });
}
function getUpdate(image, changes = {}) {
  return {
    id: Number(image.id),
    title: image.title,
    caption: image.caption,
    caption_bn: image.caption_bn,
    alt_text: image.alt_text,
    category_id: image.category_id,
    sort_order: image.sort_order ?? 0,
    is_featured: image.is_featured,
    is_published: image.is_published ?? false,
    ...changes
  };
}
function ImageFallback() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex aspect-[4/3] items-center justify-center bg-muted text-muted-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Image$1, { className: "size-10", "aria-hidden": "true" }) });
}
function GallerySection({ isAdmin }) {
  const { config, updateGallery } = useSiteConfig();
  const { heading } = config.gallerySection;
  const [images, setImages] = reactExports.useState([]);
  const [categories, setCategories] = reactExports.useState([]);
  const [stats, setStats] = reactExports.useState(EMPTY_STATS);
  const [uploadLimits, setUploadLimits] = reactExports.useState(DEFAULT_UPLOAD_LIMITS);
  const [recentUploads, setRecentUploads] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [error, setError] = reactExports.useState("");
  const [page, setPage] = reactExports.useState(1);
  const [hasMore, setHasMore] = reactExports.useState(false);
  const [publicCategory, setPublicCategory] = reactExports.useState();
  const [selectedImageIndex, setSelectedImageIndex] = reactExports.useState(null);
  const [brokenImages, setBrokenImages] = reactExports.useState(/* @__PURE__ */ new Set());
  const [uploadQueue, setUploadQueue] = reactExports.useState([]);
  const [uploadCategory, setUploadCategory] = reactExports.useState(null);
  const [adminSearch, setAdminSearch] = reactExports.useState("");
  const [statusFilter, setStatusFilter] = reactExports.useState("");
  const [categoryFilter, setCategoryFilter] = reactExports.useState();
  const [featuredFilter, setFeaturedFilter] = reactExports.useState("");
  const [sort, setSort] = reactExports.useState("custom");
  const [adminPage, setAdminPage] = reactExports.useState(1);
  const [dateFrom, setDateFrom] = reactExports.useState("");
  const [dateTo, setDateTo] = reactExports.useState("");
  const [adminHasMore, setAdminHasMore] = reactExports.useState(false);
  const [selectedIds, setSelectedIds] = reactExports.useState(/* @__PURE__ */ new Set());
  const [editing, setEditing] = reactExports.useState(null);
  const [editDraft, setEditDraft] = reactExports.useState(null);
  const [savingEdit, setSavingEdit] = reactExports.useState(false);
  const [replaceProgress, setReplaceProgress] = reactExports.useState(null);
  const [deleteTarget, setDeleteTarget] = reactExports.useState(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = reactExports.useState(false);
  const [categoryDraft, setCategoryDraft] = reactExports.useState({ name: "", description: "", sort_order: 0, is_active: true });
  const [categoryEditingId, setCategoryEditingId] = reactExports.useState(null);
  const [migrationStatus, setMigrationStatus] = reactExports.useState("");
  const [orphanFiles, setOrphanFiles] = reactExports.useState([]);
  const [draggedIndex, setDraggedIndex] = reactExports.useState(null);
  const [headingEditing, setHeadingEditing] = reactExports.useState(false);
  const [headingDraft, setHeadingDraft] = reactExports.useState(heading);
  const [headingDraftBn, setHeadingDraftBn] = reactExports.useState(config.gallerySection.headingBn ?? "");
  const fileInput = reactExports.useRef(null);
  const replaceInput = reactExports.useRef(null);
  const uploadQueueRef = reactExports.useRef(uploadQueue);
  uploadQueueRef.current = uploadQueue;
  const loadPublic = reactExports.useCallback(async (nextPage, append) => {
    setLoading(true);
    setError("");
    try {
      const result = await clinicGalleryService.listPublic(nextPage, publicCategory);
      setImages((current) => append ? [...current, ...result.images] : result.images);
      setCategories(result.categories);
      setHasMore(result.pagination.has_more);
      setPage(nextPage);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load clinic photos.");
    } finally {
      setLoading(false);
    }
  }, [publicCategory]);
  const loadAdmin = reactExports.useCallback(async (nextPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const [result, categoryResult, statisticsResult] = await Promise.all([
        clinicGalleryService.listAdmin({
          page: nextPage,
          search: adminSearch,
          status: statusFilter,
          category_id: categoryFilter,
          featured: featuredFilter,
          date_from: dateFrom,
          date_to: dateTo,
          sort
        }),
        clinicGalleryService.categories(),
        clinicGalleryService.statistics()
      ]);
      setImages((current) => nextPage === 1 ? result.images : [...current, ...result.images]);
      setCategories(categoryResult);
      setStats(statisticsResult.statistics);
      setRecentUploads(statisticsResult.recent);
      setUploadLimits(statisticsResult.limits);
      setAdminHasMore(result.pagination.has_more);
      setAdminPage(nextPage);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load gallery management.");
    } finally {
      setLoading(false);
    }
  }, [adminSearch, categoryFilter, dateFrom, dateTo, featuredFilter, sort, statusFilter]);
  reactExports.useEffect(() => {
    if (isAdmin) void loadAdmin(1);
    else void loadPublic(1, false);
  }, [isAdmin, loadAdmin, loadPublic]);
  reactExports.useEffect(() => {
    setHeadingDraft(heading);
    setHeadingDraftBn(config.gallerySection.headingBn ?? "");
  }, [config.gallerySection.headingBn, heading]);
  reactExports.useEffect(() => () => {
    for (const item of uploadQueueRef.current) URL.revokeObjectURL(item.preview);
  }, []);
  const canReorder = isAdmin && sort === "custom" && !adminSearch && !statusFilter && categoryFilter === void 0 && !featuredFilter && !dateFrom && !dateTo && adminPage === 1;
  const selectedImage = selectedImageIndex === null ? null : images[selectedImageIndex] ?? null;
  const refresh = async () => {
    setSelectedIds(/* @__PURE__ */ new Set());
    if (isAdmin) await loadAdmin(1);
    else await loadPublic(1, false);
  };
  const addFiles = async (files) => {
    const added = [];
    for (const file of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        ue.error(`${file.name}: select a JPEG, PNG, or WebP image.`);
        continue;
      }
      if (file.size < 1 || file.size > uploadLimits.file_size_bytes) {
        ue.error(`${file.name}: image must not exceed ${formatBytes(uploadLimits.file_size_bytes)}.`);
        continue;
      }
      try {
        const dimensions = await imageDimensions(file);
        if (dimensions.width > uploadLimits.max_dimension || dimensions.height > uploadLimits.max_dimension || dimensions.width * dimensions.height > uploadLimits.max_pixels) {
          ue.error(`${file.name}: image dimensions exceed the supported limit.`);
          continue;
        }
        added.push({
          key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          preview: URL.createObjectURL(file),
          ...dimensions,
          progress: 0,
          status: "ready"
        });
      } catch {
        ue.error(`${file.name}: this is not a readable image.`);
      }
    }
    setUploadQueue((current) => [...current, ...added]);
  };
  const removeQueuedFile = (key) => {
    setUploadQueue((current) => {
      const item = current.find((entry) => entry.key === key);
      if (item) URL.revokeObjectURL(item.preview);
      return current.filter((entry) => entry.key !== key);
    });
  };
  const uploadOne = async (item) => {
    setUploadQueue((current) => current.map((entry) => entry.key === item.key ? { ...entry, status: "uploading", progress: 0, error: void 0 } : entry));
    try {
      const result = await clinicGalleryService.upload(item.file, uploadCategory, (progress) => {
        setUploadQueue((current) => current.map((entry) => entry.key === item.key ? { ...entry, progress } : entry));
      });
      if (result.failed.length > 0) {
        setUploadQueue((current) => current.map((entry) => entry.key === item.key ? { ...entry, status: "failed", error: result.failed[0].message } : entry));
        return;
      }
      setUploadQueue((current) => current.map((entry) => entry.key === item.key ? { ...entry, status: "uploaded", progress: 100 } : entry));
      ue.success(`${item.file.name} uploaded as a draft.`);
      await loadAdmin(1);
    } catch (uploadError) {
      setUploadQueue((current) => current.map((entry) => entry.key === item.key ? { ...entry, status: "failed", error: uploadError instanceof Error ? uploadError.message : "Upload failed." } : entry));
    }
  };
  const uploadReady = async () => {
    for (const item of uploadQueue.filter((entry) => entry.status === "ready" || entry.status === "failed")) {
      await uploadOne(item);
    }
  };
  const openEdit = (image) => {
    setEditing(image);
    setEditDraft(getUpdate(image));
  };
  const saveEdit = async (publish = false) => {
    if (!editDraft) return;
    setSavingEdit(true);
    try {
      await clinicGalleryService.update({ ...editDraft, is_published: publish || editDraft.is_published });
      ue.success(publish ? "Image published." : "Image saved.");
      setEditing(null);
      setEditDraft(null);
      await loadAdmin(adminPage);
    } catch (saveError) {
      ue.error(saveError instanceof Error ? saveError.message : "Could not save this image.");
    } finally {
      setSavingEdit(false);
    }
  };
  const quickUpdate = async (image, changes) => {
    try {
      await clinicGalleryService.update(getUpdate(image, changes));
      await loadAdmin(adminPage);
      ue.success("Gallery image updated.");
    } catch (updateError) {
      ue.error(updateError instanceof Error ? updateError.message : "Could not update the image.");
    }
  };
  const removeImage = async () => {
    if (!deleteTarget) return;
    try {
      await clinicGalleryService.remove(Number(deleteTarget.id));
      setDeleteTarget(null);
      await loadAdmin(1);
      ue.success("Gallery image deleted.");
    } catch (deleteError) {
      ue.error(deleteError instanceof Error ? deleteError.message : "Could not delete the image.");
    }
  };
  const bulkAction = async (action) => {
    if (selectedIds.size === 0) return;
    if (action === "delete" && !window.confirm(`Permanently delete ${selectedIds.size} selected images? This cannot be undone.`)) return;
    try {
      await clinicGalleryService.bulk(action, Array.from(selectedIds), action === "delete");
      ue.success(`${selectedIds.size} image(s) ${action === "delete" ? "deleted" : action === "publish" ? "published" : "unpublished"}.`);
      await loadAdmin(1);
    } catch (bulkError) {
      ue.error(bulkError instanceof Error ? bulkError.message : "Bulk action failed.");
    }
  };
  const handleDrop = (event) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files.length > 0) void addFiles(files);
  };
  const dragOverImage = async (targetIndex) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const reordered = [...images];
    const [moved] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    setDraggedIndex(null);
    setImages(reordered);
    try {
      await clinicGalleryService.reorder(reordered.map((image) => Number(image.id)));
      ue.success("Gallery order saved.");
      await loadAdmin(1);
    } catch (reorderError) {
      ue.error(reorderError instanceof Error ? reorderError.message : "Could not save gallery order.");
      await loadAdmin(1);
    }
  };
  const saveHeading = async () => {
    try {
      await updateGallery({ heading: headingDraft.trim(), headingBn: headingDraftBn.trim() });
      setHeadingEditing(false);
      ue.success("Gallery heading updated.");
    } catch (saveError) {
      ue.error(saveError instanceof Error ? saveError.message : "Could not save gallery heading.");
    }
  };
  const runMigration = async () => {
    setMigrationStatus("Migrating existing photos…");
    try {
      const result = await clinicGalleryService.migrateLegacy();
      const summary = `${result.migrated.length} migrated, ${result.skipped.length} already migrated, ${result.failed.length} failed.`;
      setMigrationStatus(summary);
      if (result.failed.length) ue.warning(summary);
      else ue.success(summary);
      await loadAdmin(1);
    } catch (migrationError) {
      setMigrationStatus(migrationError instanceof Error ? migrationError.message : "Migration failed.");
      ue.error("Legacy photo migration failed.");
    }
  };
  const inspectOrphans = async () => {
    try {
      setOrphanFiles(await clinicGalleryService.inspectOrphans());
    } catch (orphanError) {
      ue.error(orphanError instanceof Error ? orphanError.message : "Could not inspect gallery storage.");
    }
  };
  const cleanupOrphans = async () => {
    if (!orphanFiles.length || !window.confirm(`Delete ${orphanFiles.length} confirmed orphan file(s) from Clinic Gallery storage?`)) return;
    try {
      const deleted = await clinicGalleryService.cleanupOrphans(orphanFiles.map((file) => file.path));
      ue.success(`${deleted} orphan file(s) removed.`);
      setOrphanFiles([]);
      await loadAdmin(1);
    } catch (cleanupError) {
      ue.error(cleanupError instanceof Error ? cleanupError.message : "Could not clean gallery storage.");
    }
  };
  const saveCategory = async () => {
    try {
      await clinicGalleryService.saveCategory({
        ...categoryEditingId === null ? {} : { id: categoryEditingId },
        ...categoryDraft
      });
      setCategoryDraft({ name: "", description: "", sort_order: categories.length * 10 + 10, is_active: true });
      setCategoryEditingId(null);
      setCategories(await clinicGalleryService.categories());
      ue.success("Category saved.");
    } catch (categoryError) {
      ue.error(categoryError instanceof Error ? categoryError.message : "Could not save category.");
    }
  };
  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category “${category.name}”? Reassign its images first.`)) return;
    try {
      await clinicGalleryService.deleteCategory(category.id);
      setCategories(await clinicGalleryService.categories());
      ue.success("Category deleted.");
    } catch (categoryError) {
      ue.error(categoryError instanceof Error ? categoryError.message : "Could not delete category.");
    }
  };
  const changeReplaceFile = async (file) => {
    if (!file || !editing) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      ue.error("Select a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > uploadLimits.file_size_bytes) {
      ue.error(`Image must not exceed ${formatBytes(uploadLimits.file_size_bytes)}.`);
      return;
    }
    setReplaceProgress(0);
    try {
      const dimensions = await imageDimensions(file);
      if (dimensions.width > uploadLimits.max_dimension || dimensions.height > uploadLimits.max_dimension || dimensions.width * dimensions.height > uploadLimits.max_pixels) {
        ue.error("Image dimensions exceed the supported limit.");
        return;
      }
      await clinicGalleryService.replace(Number(editing.id), file, setReplaceProgress);
      ue.success("Image replaced; existing captions and settings were preserved.");
      setReplaceProgress(null);
      setEditing(null);
      await loadAdmin(adminPage);
    } catch (replaceError) {
      setReplaceProgress(null);
      ue.error(replaceError instanceof Error ? replaceError.message : "Could not replace the image.");
    }
  };
  const changeViewer = (direction) => {
    if (selectedImageIndex === null || images.length < 2) return;
    setSelectedImageIndex((selectedImageIndex + direction + images.length) % images.length);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "gallery", className: "px-4 py-16 sm:px-6", "data-ocid": "gallery.section", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.header,
      {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.5 },
        className: "mb-8",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Images, { className: "size-5", "aria-hidden": "true" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: headingEditing ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: headingDraft, onChange: (event) => setHeadingDraft(event.target.value), "aria-label": "Gallery heading" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: headingDraftBn, onChange: (event) => setHeadingDraftBn(event.target.value), "aria-label": "Bangla gallery heading", lang: "bn" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: () => void saveHeading(), children: "Save heading" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => setHeadingEditing(false), children: "Cancel" })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-2xl font-bold text-foreground", children: heading || "Clinic Gallery" }),
                isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", size: "icon", variant: "ghost", "aria-label": "Edit gallery heading", onClick: () => setHeadingEditing(true), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "size-4" }) })
              ] }) })
            ] }),
            isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-date-from", children: "Uploaded from" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-date-from", type: "date", value: dateFrom, onChange: (event) => setDateFrom(event.target.value) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-date-to", children: "Uploaded through" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-date-to", type: "date", value: dateTo, onChange: (event) => setDateTo(event.target.value) })
              ] })
            ] }),
            isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "button", variant: "outline", onClick: () => void loadAdmin(1), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "mr-2 size-4" }),
              "Refresh"
            ] })
          ] }),
          config.gallerySection.headingBn && !headingEditing && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-lg", lang: "bn", children: config.gallerySection.headingBn }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "A glimpse of our clinic and facilities." })
        ]
      }
    ),
    error && /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { variant: "destructive", className: "mb-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDescription, { className: "flex items-center justify-between gap-3", children: [
      error,
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void refresh(), children: "Retry" })
    ] }) }),
    isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-8 space-y-6 rounded-2xl border bg-card p-4 sm:p-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-5", children: [
        ["Images", stats.total_images],
        ["Published", stats.published_images],
        ["Drafts", stats.draft_images],
        ["Featured", stats.featured_images],
        ["Storage", formatBytes(stats.storage_bytes)]
      ].map(([label, value]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-muted/50 p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xl font-bold", children: value })
      ] }, label)) }),
      recentUploads.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-semibold", children: "Recently uploaded" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-3", children: recentUploads.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2 rounded-lg border p-2 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: item.thumbnail_url ?? void 0, alt: "", className: "size-10 rounded object-cover", loading: "lazy" }),
          item.title || "Untitled image",
          " · ",
          new Date(item.created_at).toLocaleDateString()
        ] }, item.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-semibold", children: "Upload images" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: uploadCategory ?? "", onChange: (event) => setUploadCategory(event.target.value ? Number(event.target.value) : null), className: "h-10 rounded-md border bg-background px-3 text-sm", "aria-label": "Upload category", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "No category" }),
              categories.filter((category) => category.is_active !== false && category.is_active !== 0).map((category) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: category.id, children: category.name }, category.id))
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "button", variant: "outline", onClick: () => {
              var _a;
              return (_a = fileInput.current) == null ? void 0 : _a.click();
            }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "mr-2 size-4" }),
              "Choose images"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ref: fileInput, type: "file", accept: "image/jpeg,image/png,image/webp", multiple: true, hidden: true, onChange: (event) => {
              if (event.target.files) void addFiles(event.target.files);
              event.target.value = "";
            } })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { onDragOver: (event) => event.preventDefault(), onDrop: handleDrop, className: "rounded-xl border-2 border-dashed p-5 text-center text-sm text-muted-foreground", children: [
          "Drop JPEG, PNG, or WebP files here, or choose images. Maximum ",
          formatBytes(uploadLimits.file_size_bytes),
          " each; dimensions up to ",
          uploadLimits.max_dimension,
          "px and ",
          Math.round(uploadLimits.max_pixels / 1e6),
          " megapixels."
        ] }),
        uploadQueue.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          uploadQueue.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 rounded-lg border p-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: item.preview, alt: "", className: "size-16 rounded object-cover" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-[180px] flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-sm font-medium", children: item.file.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                item.width,
                " × ",
                item.height,
                " · ",
                formatBytes(item.file.size)
              ] }),
              item.status === "uploading" && /* @__PURE__ */ jsxRuntimeExports.jsx("progress", { className: "mt-1 h-2 w-full", value: item.progress, max: 100, "aria-label": `Upload progress ${item.file.name}` }),
              item.status === "failed" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-destructive", children: item.error }),
              item.status === "uploaded" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-green-700", children: "Uploaded" })
            ] }),
            item.status === "failed" && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void uploadOne(item), children: "Retry" }),
            (item.status === "ready" || item.status === "failed") && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "ghost", "aria-label": `Remove ${item.file.name}`, onClick: () => removeQueuedFile(item.key), children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "size-4" }) })
          ] }, item.key)),
          uploadQueue.some((item) => item.status === "ready" || item.status === "failed") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => void uploadReady(), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "mr-2 size-4" }),
            "Upload ready images"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void runMigration(), children: "Migrate legacy photos" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => setCategoryDialogOpen(true), children: [
          "Manage categories (",
          categories.length,
          ")"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void inspectOrphans(), children: "Inspect orphan files" }),
        migrationStatus && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "self-center text-sm text-muted-foreground", role: "status", children: migrationStatus })
      ] }),
      orphanFiles.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: "Review orphan files before deletion" }),
        orphanFiles.map((file) => /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "break-all text-xs", children: [
          file.path,
          " · ",
          formatBytes(file.size)
        ] }, file.path)),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "destructive", size: "sm", onClick: () => void cleanupOrphans(), children: "Confirm delete orphan files" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-2 xl:grid-cols-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: adminSearch, onChange: (event) => {
          setAdminSearch(event.target.value);
          setAdminPage(1);
        }, placeholder: "Search title and captions", "aria-label": "Search gallery images" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: categoryFilter ?? "", onChange: (event) => setCategoryFilter(event.target.value ? Number(event.target.value) : void 0), className: "h-10 rounded-md border bg-background px-3 text-sm", "aria-label": "Filter by category", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All categories" }),
          categories.map((category) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: category.id, children: category.name }, category.id))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: statusFilter, onChange: (event) => setStatusFilter(event.target.value), className: "h-10 rounded-md border bg-background px-3 text-sm", "aria-label": "Filter by publication status", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All statuses" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "published", children: "Published" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "draft", children: "Draft" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: featuredFilter, onChange: (event) => setFeaturedFilter(event.target.value), className: "h-10 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm", "aria-label": "Filter featured images", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All featured states" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "1", children: "Featured" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "0", children: "Not featured" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: sort, onChange: (event) => setSort(event.target.value), className: "h-10 rounded-md border bg-background px-3 text-sm", "aria-label": "Sort images", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "custom", children: "Custom order" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "newest", children: "Newest" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "oldest", children: "Oldest" })
          ] })
        ] })
      ] }),
      selectedIds.size > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded-lg bg-muted p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mr-2 text-sm", children: [
          selectedIds.size,
          " selected"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: () => void bulkAction("publish"), children: "Publish" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void bulkAction("unpublish"), children: "Unpublish" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: () => void bulkAction("delete"), children: "Delete selected" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => setSelectedIds(/* @__PURE__ */ new Set()), children: "Clear selection" })
      ] }),
      canReorder && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Drag the first page of images to change their saved display order." })
    ] }),
    !isAdmin && categories.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: publicCategory === void 0 ? "default" : "outline", onClick: () => setPublicCategory(void 0), children: "All photos" }),
      categories.map((category) => /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: publicCategory === category.id ? "default" : "outline", onClick: () => setPublicCategory(category.id), children: category.name }, category.id))
    ] }),
    loading && images.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "py-10 text-center text-sm text-muted-foreground", role: "status", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "mr-2 inline size-4 animate-spin" }),
      "Loading clinic photos…"
    ] }),
    !loading && images.length === 0 && !error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground", children: isAdmin ? "No images match these filters. Upload a photo or migrate the legacy gallery." : "Clinic photos will appear here soon." }),
    images.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", children: images.map((image, index) => {
      const key = String(image.id);
      const canAdminEdit = isAdmin && !image.legacy;
      const thumbnailUrl = image.thumbnail_url || image.image_url;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.article, { initial: { opacity: 0, scale: 0.98 }, whileInView: { opacity: 1, scale: 1 }, viewport: { once: true }, transition: { duration: 0.25 }, draggable: canReorder, onDragStart: () => setDraggedIndex(index), onDragOver: (event) => event.preventDefault(), onDrop: () => void dragOverImage(index), className: `group overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md ${image.is_featured ? "border-primary/50 ring-1 ring-primary/20" : ""} ${canReorder ? "cursor-grab active:cursor-grabbing" : ""}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "block w-full text-left", "aria-label": `View ${image.title || image.caption || `clinic photo ${index + 1}`}`, onClick: () => setSelectedImageIndex(index), children: brokenImages.has(key) || !thumbnailUrl ? /* @__PURE__ */ jsxRuntimeExports.jsx(ImageFallback, {}) : /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: thumbnailUrl, alt: image.alt_text || image.caption || "", width: image.width || void 0, height: image.height || void 0, loading: "lazy", decoding: "async", onError: () => setBrokenImages((current) => new Set(current).add(key)), className: "aspect-[4/3] w-full bg-muted object-cover transition-transform group-hover:scale-[1.02]" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            image.category && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", children: image.category }),
            image.is_featured && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { children: "Featured" }),
            isAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: image.is_published ? "default" : "secondary", children: image.is_published ? "Published" : "Draft" }),
            image.legacy && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", children: "Legacy · migration pending" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "line-clamp-2 text-sm font-medium", children: image.title || image.caption || "Clinic photo" }),
          image.caption && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "line-clamp-2 text-xs text-muted-foreground", children: image.caption }),
          image.caption_bn && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { lang: "bn", className: "line-clamp-2 text-xs text-muted-foreground", children: image.caption_bn }),
          canAdminEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 border-t pt-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: selectedIds.has(Number(image.id)), "aria-label": `Select ${image.title || `image ${index + 1}`}`, onChange: (event) => setSelectedIds((current) => {
              const next = new Set(current);
              if (event.target.checked) next.add(Number(image.id));
              else next.delete(Number(image.id));
              return next;
            }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: "outline", onClick: () => openEdit(image), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "mr-1 size-3" }),
              "Edit / preview"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => void quickUpdate(image, { is_featured: !image.is_featured }), children: image.is_featured ? "Unfeature" : "Feature" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => void quickUpdate(image, { is_published: !image.is_published }), children: image.is_published ? "Unpublish" : "Publish" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "ghost", "aria-label": `Delete ${image.title || `image ${index + 1}`}`, onClick: () => setDeleteTarget(image), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "size-4 text-destructive" }) })
          ] })
        ] })
      ] }, key);
    }) }),
    (isAdmin ? adminHasMore : hasMore) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: loading, onClick: () => isAdmin ? void loadAdmin(adminPage + 1) : void loadPublic(page + 1, true), children: "Load more photos" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: selectedImage !== null, onOpenChange: (open) => {
      if (!open) setSelectedImageIndex(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { className: "max-h-[90dvh] max-w-5xl overflow-y-auto p-3 sm:p-5", onKeyDown: (event) => {
      if (event.key === "ArrowLeft") changeViewer(-1);
      if (event.key === "ArrowRight") changeViewer(1);
    }, children: selectedImage && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: selectedImage.title || selectedImage.caption || "Clinic photo" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          selectedImageIndex + 1,
          " of ",
          images.length
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex min-h-40 items-center justify-center rounded-lg bg-black/5", children: [
        selectedImage.image_url ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: selectedImage.image_url, alt: selectedImage.alt_text || selectedImage.caption || "", className: "max-h-[65dvh] w-full object-contain", onError: () => setBrokenImages((current) => new Set(current).add(String(selectedImage.id))) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ImageFallback, {}),
        images.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "secondary", className: "absolute left-2 top-1/2 -translate-y-1/2", "aria-label": "Previous image", onClick: () => changeViewer(-1), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "secondary", className: "absolute right-2 top-1/2 -translate-y-1/2", "aria-label": "Next image", onClick: () => changeViewer(1), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, {}) })
        ] })
      ] }),
      selectedImage.caption && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: selectedImage.caption }),
      selectedImage.caption_bn && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { lang: "bn", className: "text-sm", children: selectedImage.caption_bn })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: editing !== null, onOpenChange: (open) => {
      if (!open) {
        setEditing(null);
        setEditDraft(null);
      }
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { className: "max-h-[90dvh] max-w-3xl overflow-y-auto", children: editing && editDraft && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Edit gallery image" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Preview is private to authorized administrators until published." })
      ] }),
      editing.image_url ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: editing.image_url, alt: editDraft.alt_text, className: "max-h-72 w-full rounded-lg bg-muted object-contain" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ImageFallback, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-edit-title", children: "Image title" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-edit-title", value: editDraft.title, onChange: (event) => setEditDraft({ ...editDraft, title: event.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-edit-alt", children: "Alternative text" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-edit-alt", value: editDraft.alt_text, onChange: (event) => setEditDraft({ ...editDraft, alt_text: event.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-edit-category", children: "Category" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "gallery-edit-category", value: editDraft.category_id ?? "", onChange: (event) => setEditDraft({ ...editDraft, category_id: event.target.value ? Number(event.target.value) : null }), className: "h-10 w-full rounded-md border bg-background px-3 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "No category" }),
            categories.map((category) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: category.id, children: category.name }, category.id))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-edit-order", children: "Display order" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-edit-order", type: "number", min: 0, value: editDraft.sort_order, onChange: (event) => setEditDraft({ ...editDraft, sort_order: Number(event.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 sm:col-span-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-edit-caption", children: "English caption" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "gallery-edit-caption", value: editDraft.caption, onChange: (event) => setEditDraft({ ...editDraft, caption: event.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 sm:col-span-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-edit-caption-bn", children: "Bangla caption" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "gallery-edit-caption-bn", lang: "bn", value: editDraft.caption_bn, onChange: (event) => setEditDraft({ ...editDraft, caption_bn: event.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: editDraft.is_featured, onChange: (event) => setEditDraft({ ...editDraft, is_featured: event.target.checked }) }),
          "Featured"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: editDraft.is_published, onChange: (event) => setEditDraft({ ...editDraft, is_published: event.target.checked }) }),
          "Published"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ref: replaceInput, type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true, onChange: (event) => {
        var _a;
        void changeReplaceFile((_a = event.target.files) == null ? void 0 : _a[0]);
        event.target.value = "";
      } }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => {
        var _a;
        return (_a = replaceInput.current) == null ? void 0 : _a.click();
      }, disabled: replaceProgress !== null, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "mr-2 size-4" }),
        "Replace image"
      ] }),
      replaceProgress !== null && /* @__PURE__ */ jsxRuntimeExports.jsx("progress", { className: "h-2 w-full", value: replaceProgress, max: 100, "aria-label": "Replacement upload progress" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", onClick: () => {
          setEditing(null);
          setEditDraft(null);
        }, children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void saveEdit(false), disabled: savingEdit, children: "Save" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => void saveEdit(true), disabled: savingEdit, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "mr-2 size-4" }),
          "Publish"
        ] })
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: deleteTarget !== null, onOpenChange: (open) => {
      if (!open) setDeleteTarget(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { children: deleteTarget && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Delete this gallery image?" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          "This removes “",
          deleteTarget.title || deleteTarget.caption || "Clinic photo",
          "” from the gallery. The physical file is deleted only when it is not referenced elsewhere."
        ] })
      ] }),
      deleteTarget.thumbnail_url ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: deleteTarget.thumbnail_url, alt: deleteTarget.alt_text, className: "max-h-56 w-full rounded-lg object-contain" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ImageFallback, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", onClick: () => setDeleteTarget(null), children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "destructive", onClick: () => void removeImage(), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "mr-2 size-4" }),
          "Delete image"
        ] })
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: categoryDialogOpen, onOpenChange: setCategoryDialogOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-h-[90dvh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Manage gallery categories" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Categories with assigned images cannot be deleted until those images are reassigned." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: categories.map((category) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 rounded border p-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1 text-sm", children: [
          category.name,
          " · ",
          category.image_count ?? 0,
          " images"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => {
          setCategoryEditingId(category.id);
          setCategoryDraft({ name: category.name, description: category.description ?? "", sort_order: category.sort_order ?? 0, is_active: Boolean(category.is_active) });
        }, children: "Edit" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "ghost", onClick: () => void clinicGalleryService.saveCategory({ id: category.id, name: category.name, description: category.description ?? "", sort_order: category.sort_order ?? 0, is_active: !(category.is_active === true || category.is_active === 1) }).then(async () => setCategories(await clinicGalleryService.categories())).catch((categoryError) => ue.error(categoryError instanceof Error ? categoryError.message : "Could not update category.")), children: category.is_active === true || category.is_active === 1 ? "Disable" : "Enable" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "ghost", "aria-label": `Delete category ${category.name}`, onClick: () => void deleteCategory(category), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "size-4 text-destructive" }) })
      ] }, category.id)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 border-t pt-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-semibold", children: categoryEditingId ? "Edit category" : "Add category" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-category-name", children: "Name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-category-name", value: categoryDraft.name, onChange: (event) => setCategoryDraft({ ...categoryDraft, name: event.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-category-description", children: "Description" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "gallery-category-description", value: categoryDraft.description, onChange: (event) => setCategoryDraft({ ...categoryDraft, description: event.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "gallery-category-order", children: "Display order" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "gallery-category-order", type: "number", min: 0, value: categoryDraft.sort_order, onChange: (event) => setCategoryDraft({ ...categoryDraft, sort_order: Number(event.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => void saveCategory(), disabled: !categoryDraft.name.trim(), children: categoryEditingId ? "Save category" : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "mr-2 size-4" }),
            "Add category"
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", onClick: () => {
            setCategoryEditingId(null);
            setCategoryDraft({ name: "", description: "", sort_order: categories.length * 10 + 10, is_active: true });
          }, children: "Clear" })
        ] })
      ] })
    ] }) })
  ] }) });
}
function ContentAdminDashboard() {
  const { admin } = useAdminAuth();
  const canManageHero = [
    "super_admin",
    "system_admin",
    "admin",
    "administrator"
  ].includes((admin == null ? void 0 : admin.role) ?? "");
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
        allowPasswordChange: false,
        canManageHero
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "about-content", "aria-label": "Homepage About content", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AboutContentAdmin, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "clinic-page", "aria-label": "Clinic page content", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ClinicPageAdmin, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { "aria-label": "Educational videos", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminVideoLibrary, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "gallery", "aria-label": "Website gallery", children: /* @__PURE__ */ jsxRuntimeExports.jsx(GallerySection, { isAdmin: true }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "testimonials", "aria-label": "Website testimonials", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TestimonialsSection, { isAdmin: true }) })
  ] });
}
export {
  ContentAdminDashboard as default
};
