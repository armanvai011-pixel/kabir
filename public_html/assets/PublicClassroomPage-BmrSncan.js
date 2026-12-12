import { r as reactExports, g as get, j as jsxRuntimeExports, B as Button, ar as GraduationCap, O as Card, P as CardHeader, al as CardTitle, ah as BookOpen, Q as CardContent, i as CalendarDays } from "./index-DJLpJnJ6.js";
import { V as Video } from "./video-CYZZKTUy.js";
import { C as Clock } from "./clock-BhI_Qf0u.js";
function PublicClassroomPage() {
  const [data, setData] = reactExports.useState(null);
  const [tab, setTab] = reactExports.useState("overview");
  const [search, setSearch] = reactExports.useState("");
  reactExports.useEffect(() => {
    let active = true;
    get("/classroom/public.php").then((v) => {
      if (active) setData(v);
    }).catch(() => {
      if (active) setData({ exams: [], schedules: [], pdfs: [], videos: [] });
    });
    return () => {
      active = false;
    };
  }, []);
  const pdfs = ((data == null ? void 0 : data.pdfs) ?? []).filter((r) => {
    const text = `${r.title ?? ""} ${r.description ?? ""} ${r.original_name}`.toLowerCase();
    return text.includes(search.toLowerCase());
  }).slice(0, 3);
  const videos = ((data == null ? void 0 : data.videos) ?? []).slice(0, 3);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "min-h-screen bg-slate-50 px-4 py-10", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "mb-6 flex flex-wrap items-end justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-primary", children: "Student LMS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-3xl font-bold", children: "Public Classroom" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
        window.location.href = "/";
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(GraduationCap, { className: "mr-2 size-4" }),
        "Student Login / Join Classroom"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 md:grid-cols-[220px_1fr]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "h-fit rounded-xl border bg-white p-2", children: [
        ["overview", "Overview"],
        ["schedules", "Class Schedule"],
        ["announcements", "Announcements"],
        ["exams", "Exam Schedule"]
      ].map(([key, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setTab(key), className: `w-full rounded-lg px-3 py-2 text-left text-sm ${tab === key ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`, children: label }, key)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
        tab === "overview" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "size-5" }),
                "Featured PDF Notes"
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("input", { className: "mb-3 h-9 w-full rounded border px-3 text-sm", placeholder: "Search PDFs...", value: search, onChange: (e) => setSearch(e.target.value) }),
                pdfs.length ? pdfs.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 rounded border p-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: r.title || r.original_name }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: r.description || "Study resource" })
                ] }, r.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No public PDF resources." })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Video, { className: "size-5" }),
                "Featured Video Lectures"
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: videos.length ? videos.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 rounded border p-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: r.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: r.estimated_duration || "Authorized public preview" })
              ] }, r.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No public video lectures." }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Upcoming Exams" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.exams) ?? []).length ? ((data == null ? void 0 : data.exams) ?? []).slice(0, 5).map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 rounded border p-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: e.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                e.subject || "General",
                " · ",
                e.exam_date,
                " · ",
                e.start_time
              ] })
            ] }, e.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No upcoming exams scheduled." }) })
          ] })
        ] }),
        tab === "schedules" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Class Schedule" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.schedules) ?? []).length ? ((data == null ? void 0 : data.schedules) ?? []).map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 rounded-xl border p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: c.topic || c.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-primary", children: c.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-sm text-muted-foreground", children: [
              c.instructor_name || "Instructor",
              " · ",
              c.subject || "General"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 flex items-center gap-1 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "size-3" }),
              c.class_date,
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "ml-2 size-3" }),
              c.start_time,
              "–",
              c.end_time
            ] }),
            c.venue && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs", children: c.venue })
          ] }, c.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published classes scheduled." }) })
        ] }),
        tab === "announcements" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Announcements" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Instructor announcements are available after student sign-in." }) })
        ] }),
        tab === "exams" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Exam Schedule" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.exams) ?? []).length ? ((data == null ? void 0 : data.exams) ?? []).map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 rounded border p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: e.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm", children: [
              e.subject || "General",
              " · ",
              e.exam_date,
              " · ",
              e.start_time
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              e.duration_minutes,
              " minutes · ",
              e.instructions || "No instructions added."
            ] })
          ] }, e.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No exams scheduled." }) })
        ] })
      ] })
    ] })
  ] }) });
}
export {
  PublicClassroomPage as default
};
