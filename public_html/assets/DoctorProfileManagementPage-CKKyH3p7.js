import { s as useEmailAuth, a8 as useAdminAuth, r as reactExports, j as jsxRuntimeExports, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, L as Label, I as Input, B as Button, u as ue } from "./index-CAmt7JDJ.js";
import { d as doctorProfileService } from "./doctorProfiles-Df5EyKlU.js";
const emptyProfile = {
  name: "",
  slug: "",
  designation: "",
  specialty: "",
  short_qualifications: "",
  short_bio: "",
  full_bio: "",
  presentation_level: "basic",
  homepage_visible: true,
  is_featured: false,
  display_order: 0
};
function DoctorProfileManagementPage() {
  const { currentDoctor } = useEmailAuth();
  const { admin } = useAdminAuth();
  const accountRole = (currentDoctor == null ? void 0 : currentDoctor.role) ?? (admin == null ? void 0 : admin.role);
  const canManageLinks = accountRole === "admin" || accountRole === "super_admin";
  const [profiles, setProfiles] = reactExports.useState([]);
  const [linkRequests, setLinkRequests] = reactExports.useState([]);
  const [linkHistory, setLinkHistory] = reactExports.useState([]);
  const [draft, setDraft] = reactExports.useState(emptyProfile);
  const [saving, setSaving] = reactExports.useState(false);
  const [photoUploading, setPhotoUploading] = reactExports.useState(false);
  const photoInputRef = reactExports.useRef(null);
  const load = async () => {
    try {
      const result = await doctorProfileService.adminList();
      setProfiles(result.doctors);
      setLinkRequests(result.linkRequests);
      setLinkHistory(result.linkHistory);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load doctor profiles.");
    }
  };
  reactExports.useEffect(() => {
    void load();
  }, []);
  const save = async () => {
    var _a;
    if (!((_a = draft.name) == null ? void 0 : _a.trim())) {
      ue.error("Doctor name is required.");
      return;
    }
    setSaving(true);
    try {
      await doctorProfileService.save(draft);
      ue.success("Doctor profile saved.");
      setDraft(emptyProfile);
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save doctor profile.");
    } finally {
      setSaving(false);
    }
  };
  const uploadPhoto = async (file) => {
    setPhotoUploading(true);
    try {
      const result = await doctorProfileService.uploadPhoto(file);
      setDraft((current) => ({ ...current, photograph_url: result.url }));
      ue.success("Photograph uploaded.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Photograph upload failed.");
    } finally {
      setPhotoUploading(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-primary", children: "Administration" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Doctor Profile Management" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Add or edit doctor profile" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Full name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.name || "", onChange: (e) => setDraft({ ...draft, name: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Full name (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: draft.name_bn || "", onChange: (e) => setDraft({ ...draft, name_bn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "URL slug" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.slug || "", onChange: (e) => setDraft({ ...draft, slug: e.target.value }), placeholder: "dr-name" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Designation" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.designation || "", onChange: (e) => setDraft({ ...draft, designation: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Designation (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: draft.designation_bn || "", onChange: (e) => setDraft({ ...draft, designation_bn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Specialty" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.specialty || "", onChange: (e) => setDraft({ ...draft, specialty: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Specialty (Bangla)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: draft.specialty_bn || "", onChange: (e) => setDraft({ ...draft, specialty_bn: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Qualifications" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.short_qualifications || "", onChange: (e) => setDraft({ ...draft, short_qualifications: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Workplace" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.workplace || "", onChange: (e) => setDraft({ ...draft, workplace: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Years of experience" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", min: 0, value: draft.years_experience || 0, onChange: (e) => setDraft({ ...draft, years_experience: Number(e.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Public contact" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.public_contact || "", onChange: (e) => setDraft({ ...draft, public_contact: e.target.value }) })
        ] }),
        canManageLinks && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Private login account email" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "email", value: draft.account_email || "", onChange: (e) => setDraft({ ...draft, account_email: e.target.value }), placeholder: "doctor@example.com" })
        ] }),
        draft.doctor_id && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Permanent doctor ID" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: String(draft.doctor_id), readOnly: true })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Profile level" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-10 w-full rounded-md border px-3", value: draft.presentation_level, onChange: (e) => setDraft({ ...draft, presentation_level: e.target.value }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "basic", children: "Basic" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "complete", children: "Complete" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "featured", children: "Featured" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Display order" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: draft.display_order || 0, onChange: (e) => setDraft({ ...draft, display_order: Number(e.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Photograph" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex items-center gap-3", children: [
            draft.photograph_url && /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: draft.photograph_url, alt: "", className: "h-16 w-16 rounded-xl object-cover" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ref: photoInputRef, type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true, onChange: (event) => {
              var _a;
              const file = (_a = event.target.files) == null ? void 0 : _a[0];
              if (file) void uploadPhoto(file);
              event.target.value = "";
            } }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", disabled: photoUploading, onClick: () => {
              var _a;
              return (_a = photoInputRef.current) == null ? void 0 : _a.click();
            }, children: photoUploading ? "Uploading…" : "Upload photograph" }),
            draft.photograph_url && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "ghost", onClick: () => setDraft({ ...draft, photograph_url: "" }), children: "Remove" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: Boolean(draft.homepage_visible), onChange: (e) => setDraft({ ...draft, homepage_visible: e.target.checked }) }),
          "Show on homepage"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: Boolean(draft.is_featured), onChange: (e) => setDraft({ ...draft, is_featured: e.target.checked }) }),
          "Featured"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Short introduction" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { className: "min-h-24 w-full rounded-md border p-3", value: draft.short_bio || "", onChange: (e) => setDraft({ ...draft, short_bio: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Full biography" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { className: "min-h-32 w-full rounded-md border p-3", value: draft.full_bio || "", onChange: (e) => setDraft({ ...draft, full_bio: e.target.value }) })
        ] }),
        draft.id && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2 grid gap-3 rounded-lg border p-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sm:col-span-2 font-semibold", children: "Primary chamber" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Chamber name" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.chamber_name || "", onChange: (e) => setDraft({ ...draft, chamber_name: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Chamber address" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.chamber_address || "", onChange: (e) => setDraft({ ...draft, chamber_address: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Bangla address" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { lang: "bn", value: draft.chamber_address_bn || "", onChange: (e) => setDraft({ ...draft, chamber_address_bn: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Appointment instructions" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.appointment_instructions || "", onChange: (e) => setDraft({ ...draft, appointment_instructions: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-2 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: () => void doctorProfileService.saveChamber({
            doctor_profile_id: draft.id,
            name_en: draft.chamber_name,
            address_en: draft.chamber_address,
            address_bn: draft.chamber_address_bn,
            phone: draft.public_contact,
            is_active: true
          }).then(() => ue.success("Chamber saved")).catch((error) => ue.error(error instanceof Error ? error.message : "Could not save chamber")), children: "Save chamber" }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-2 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: saving, onClick: () => void save(), children: saving ? "Saving…" : "Save Draft" }) })
      ] })
    ] }),
    canManageLinks && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Doctor account link requests" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
        linkRequests.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No pending link requests." }),
        linkRequests.map((request) => {
          const profile = profiles.find((item) => item.id === request.doctor_profile_id);
          const conflict = profiles.some(
            (item) => item.id !== request.doctor_profile_id && item.user_id === request.requested_by_user_id
          );
          return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-lg border p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: request.profile_name || (profile == null ? void 0 : profile.name) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
                request.requester_name,
                " · ",
                request.requested_email
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
                "Requested ",
                new Date(request.requested_at).toLocaleString()
              ] }),
              conflict && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm font-medium text-destructive", children: "Conflict: this account is already linked to another profile." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  size: "sm",
                  disabled: conflict,
                  onClick: () => void doctorProfileService.linkAction("approve", { requestId: request.id }).then(load).catch((error) => ue.error(error instanceof Error ? error.message : "Could not approve link")),
                  children: "Approve"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  size: "sm",
                  variant: "outline",
                  onClick: () => {
                    const note = window.prompt("Optional rejection reason") ?? "";
                    void doctorProfileService.linkAction("reject", { requestId: request.id, note }).then(load).catch((error) => ue.error(error instanceof Error ? error.message : "Could not reject link"));
                  },
                  children: "Reject"
                }
              )
            ] })
          ] }) }, request.id);
        })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Existing profiles" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-2", children: profiles.map(
        (profile) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: profile.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              profile.specialty,
              " · ",
              profile.status,
              " · ",
              profile.presentation_level
            ] }),
            canManageLinks && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: "Link:" }),
              " ",
              profile.link_status === "linked" ? `${profile.linked_account_name || "Approved account"} · ${profile.linked_email || "Email hidden"}` : "Unlinked"
            ] }),
            canManageLinks && profile.link_status === "linked" && profile.linked_account_active !== 1 && profile.linked_account_active !== true && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-destructive", children: "Warning: linked account is inactive." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => setDraft(profile), children: "Edit" }),
            canManageLinks && profile.link_status === "linked" && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => {
              if (window.confirm("Unlink this internal account? Historical appointments and clinical records will remain unchanged.")) {
                const note = window.prompt("Optional unlink reason") ?? "";
                void doctorProfileService.linkAction("unlink", { doctorProfileId: Number(profile.id), note }).then(load).catch((error) => ue.error(error instanceof Error ? error.message : "Could not unlink profile"));
              }
            }, children: "Unlink" }),
            profile.status !== "published" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: () => void doctorProfileService.status(Number(profile.id), "publish").then(load).catch((e) => ue.error(e instanceof Error ? e.message : "Publish failed")), children: "Publish" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void doctorProfileService.status(Number(profile.id), "unpublish").then(load).catch((e) => ue.error(e instanceof Error ? e.message : "Unpublish failed")), children: "Unpublish" }),
            profile.status === "archived" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void doctorProfileService.status(Number(profile.id), "restore").then(load).catch((e) => ue.error(e instanceof Error ? e.message : "Restore failed")), children: "Restore" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void doctorProfileService.status(Number(profile.id), "archive").then(load).catch((e) => ue.error(e instanceof Error ? e.message : "Archive failed")), children: "Archive" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "outline", onClick: () => void doctorProfileService.status(Number(profile.id), "trash").then(load).catch((e) => ue.error(e instanceof Error ? e.message : "Trash failed")), children: "Trash" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: () => {
              if (window.confirm("Permanently delete this doctor profile?")) {
                void doctorProfileService.permanentDelete(Number(profile.id)).then(load).catch((e) => ue.error(e instanceof Error ? e.message : "Permanent delete failed"));
              }
            }, children: "Delete permanently" })
          ] })
        ] }, profile.id)
      ) })
    ] }),
    canManageLinks && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Link history and audit" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-2", children: [
        linkHistory.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No link history yet." }),
        linkHistory.map((entry) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: entry.profile_name }),
              " · ",
              entry.requester_name,
              " · ",
              entry.requested_email
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium capitalize", children: entry.status })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
            "Requested ",
            new Date(entry.requested_at).toLocaleString(),
            entry.decided_at ? ` · Decision ${new Date(entry.decided_at).toLocaleString()} by ${entry.decider_name || "Administrator"}` : "",
            entry.decision_note ? ` · ${entry.decision_note}` : ""
          ] })
        ] }, entry.id))
      ] })
    ] })
  ] });
}
export {
  DoctorProfileManagementPage as default
};
