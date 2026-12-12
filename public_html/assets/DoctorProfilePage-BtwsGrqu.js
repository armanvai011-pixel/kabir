import { aq as useParams, r as reactExports, j as jsxRuntimeExports, z as LoaderCircle, O as Card, Q as CardContent, B as Button, i as CalendarDays, E as Building2 } from "./index-DJLpJnJ6.js";
import { d as doctorProfileService } from "./doctorProfiles-CUBryi2w.js";
import { D as Download } from "./download-BfaCoFhZ.js";
function DoctorProfilePage() {
  var _a, _b, _c, _d;
  const { slug } = useParams({ strict: false });
  const [doctor, setDoctor] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(true);
  const [error, setError] = reactExports.useState("");
  reactExports.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    doctorProfileService.publicDetail(slug).then((result) => {
      if (!active) return;
      setDoctor(result.doctor);
      document.title = `${result.doctor.name} — Doctor Profile | Dr. Arman Kabir Care`;
    }).catch((loadError) => {
      if (active) setError(loadError instanceof Error ? loadError.message : "Doctor profile unavailable.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);
  if (loading) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex min-h-[60vh] items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "size-6 animate-spin" }) });
  if (error || !doctor) return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "mx-auto max-w-3xl px-4 py-16 text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Doctor profile unavailable" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-muted-foreground", children: error })
  ] });
  const startAppointment = () => {
    window.location.href = `/Appointments?doctor=${encodeURIComponent(String(doctor.id ?? doctor.slug))}`;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "min-h-screen bg-background px-4 py-10 sm:px-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "mx-auto max-w-5xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "grid gap-6 p-6 md:grid-cols-[220px_1fr] md:p-8", children: [
      doctor.photograph_url ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: doctor.photograph_url, alt: doctor.name, className: "h-56 w-full rounded-2xl object-cover md:h-64" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-56 items-center justify-center rounded-2xl bg-primary/10 text-4xl font-bold text-primary md:h-64", children: doctor.name.split(" ").slice(-2).map((word) => word[0]).join("") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: doctor.designation || "Doctor" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl font-bold", children: doctor.name }),
        doctor.specialty && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-lg text-primary", children: doctor.specialty }),
        doctor.short_qualifications && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: doctor.short_qualifications }),
        doctor.years_experience != null && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
          doctor.years_experience,
          " years of experience"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: startAppointment, className: "mt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "mr-2 size-4" }),
          "Book Appointment"
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 grid gap-6 md:grid-cols-2", children: [
      (doctor.full_bio || doctor.short_bio) && /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold", children: "About the Doctor" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 whitespace-pre-line text-muted-foreground", children: doctor.full_bio || doctor.short_bio })
      ] }) }),
      (doctor.workplace || doctor.chamber_name || doctor.chamber_address || (((_a = doctor.chambers) == null ? void 0 : _a.length) ?? 0) > 0) && /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold", children: "Hospital and Chambers" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 space-y-3 text-sm text-muted-foreground", children: [
          doctor.workplace && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Building2, { className: "mt-0.5 size-4 shrink-0" }),
            doctor.workplace
          ] }),
          (_b = doctor.chambers) == null ? void 0 : _b.map((chamber) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3", children: [
            chamber.name_en && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-foreground", children: chamber.name_en }),
            chamber.address_en && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "whitespace-pre-line", children: chamber.address_en }),
            chamber.visiting_days && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              "Visiting days: ",
              chamber.visiting_days
            ] }),
            chamber.opens_at && chamber.closes_at && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              chamber.opens_at,
              " – ",
              chamber.closes_at
            ] }),
            chamber.phone && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: chamber.phone })
          ] }, chamber.id)),
          !((_c = doctor.chambers) == null ? void 0 : _c.length) && doctor.chamber_address && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "whitespace-pre-line", children: doctor.chamber_address })
        ] })
      ] }) }),
      doctor.appointment_instructions && /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold", children: "Appointment Instructions" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 whitespace-pre-line text-muted-foreground", children: doctor.appointment_instructions })
      ] }) }),
      ((_d = doctor.cv) == null ? void 0 : _d.pdf_path) && /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-bold", children: "Doctor CV" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: doctor.cv.pdf_path, target: "_blank", rel: "noreferrer", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "mt-3", variant: "outline", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "mr-2 size-4" }),
          "View / Download CV"
        ] }) })
      ] }) })
    ] })
  ] }) });
}
export {
  DoctorProfilePage as default
};
