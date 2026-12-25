import { r as reactExports, g as get, j as jsxRuntimeExports, B as Button, ar as GraduationCap, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, i as CalendarDays } from "./index-BZyUNQ5P.js";
import { C as Clock } from "./clock-BddEEzO0.js";
function PublicClassroomPage() {
  const [data, setData] = reactExports.useState(null);
  const [doctors, setDoctors] = reactExports.useState([]);
  const [selectedDoctor, setSelectedDoctor] = reactExports.useState(null);
  const [tab, setTab] = reactExports.useState("overview");
  reactExports.useEffect(() => {
    let active = true;
    get("/doctor-profiles/public-list.php").then((value) => {
      if (!active) return;
      const available = value.doctors ?? [];
      setDoctors(available);
      if (available.length) setSelectedDoctor((current) => current ?? available[0].id);
    }).catch(() => {
      if (active) setDoctors([]);
    });
    return () => {
      active = false;
    };
  }, []);
  reactExports.useEffect(() => {
    if (!selectedDoctor) return;
    let active = true;
    get(`/classroom/public.php?doctor_profile_id=${selectedDoctor}`).then((value) => {
      if (active) setData(value);
    }).catch(() => {
      if (active) setData(null);
    });
    return () => {
      active = false;
    };
  }, [selectedDoctor]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "min-h-screen bg-slate-50 px-4 py-10", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "mb-6 flex flex-wrap items-end justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-primary", children: "Student LMS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-3xl font-bold", children: (data == null ? void 0 : data.doctor.name) ?? "Public Classroom" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
        window.location.href = "/";
      }, children: [
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(GraduationCap, { className: "mr-2 size-4" }),
        "Student Login / Join Classroom"
      ] })
    ] }),
    doctors.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-6 flex flex-wrap gap-2", "aria-label": "Choose a doctor classroom", children: doctors.map((doctor) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      Button,
      {
        type: "button",
        variant: selectedDoctor === doctor.id ? "default" : "outline",
        onClick: () => setSelectedDoctor(doctor.id),
        children: doctor.name
      },
      doctor.id
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 md:grid-cols-[220px_1fr]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "h-fit rounded-xl border bg-white p-2", children: [
        ["overview", "Overview"],
        ["schedules", "Class Schedule"],
        ["announcements", "Announcements"],
        ["exams", "Exam Schedule"]
      ].map(([key, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setTab(key), className: `w-full rounded-lg px-3 py-2 text-left text-sm ${tab === key ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`, children: label }, key)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
        tab === "overview" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Upcoming Exams" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.exams) ?? []).length ? data == null ? void 0 : data.exams.slice(0, 5).map((exam) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 rounded border p-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: exam.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                exam.subject || "General",
                " · ",
                exam.exam_date,
                " · ",
                exam.start_time
              ] })
            ] }, exam.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No upcoming exams scheduled." }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Announcements" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.announcements) ?? []).length ? data == null ? void 0 : data.announcements.slice(0, 5).map((announcement) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 rounded border p-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: announcement.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: announcement.content })
            ] }, announcement.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published announcements." }) })
          ] })
        ] }),
        tab === "schedules" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Class Schedule" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.schedules) ?? []).length ? data == null ? void 0 : data.schedules.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 rounded-xl border p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: item.topic || item.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-primary", children: item.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-sm text-muted-foreground", children: [
              item.instructor_name || "Instructor",
              " · ",
              item.subject || "General"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 flex items-center gap-1 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "size-3" }),
              item.class_date,
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "ml-2 size-3" }),
              item.start_time,
              "–",
              item.end_time
            ] }),
            item.venue && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs", children: item.venue })
          ] }, item.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published classes scheduled." }) })
        ] }),
        tab === "announcements" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Announcements" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.announcements) ?? []).length ? data == null ? void 0 : data.announcements.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 rounded-xl border p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: item.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: item.content })
          ] }, item.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No published announcements." }) })
        ] }),
        tab === "exams" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Exam Schedule" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: ((data == null ? void 0 : data.exams) ?? []).length ? data == null ? void 0 : data.exams.map((exam) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 rounded border p-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: exam.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm", children: [
              exam.subject || "General",
              " · ",
              exam.exam_date,
              " · ",
              exam.start_time
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              exam.duration_minutes,
              " minutes · ",
              exam.instructions || "No instructions added."
            ] })
          ] }, exam.id)) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No exams scheduled." }) })
        ] })
      ] })
    ] })
  ] }) });
}
export {
  PublicClassroomPage as default
};
