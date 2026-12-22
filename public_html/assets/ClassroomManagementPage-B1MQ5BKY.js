import { r as reactExports, j as jsxRuntimeExports, B as Button, O as Card, P as CardHeader, al as CardTitle, Q as CardContent, I as Input, S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem, as as Switch, g as get, u as ue, p as post } from "./index-CKrpRTXi.js";
import { T as Textarea } from "./textarea-C5UfJ4b-.js";
function ClassroomManagementPage() {
  const [tab, setTab] = reactExports.useState("courses");
  const [courses, setCourses] = reactExports.useState([]);
  const [exams, setExams] = reactExports.useState([]);
  const [classes, setClasses] = reactExports.useState([]);
  const [announcements, setAnnouncements] = reactExports.useState([]);
  const [course, setCourse] = reactExports.useState({ title: "", description: "", description_bn: "", category: "", difficulty: "beginner", status: "draft", instructor_id: 0 });
  const [exam, setExam] = reactExports.useState({ title: "", subject: "", exam_date: "", start_time: "", duration_minutes: 60, instructions: "", is_published: false, is_public: true, status: "upcoming" });
  const [classRow, setClassRow] = reactExports.useState({ title: "", subject: "", topic: "", instructor_name: "", class_date: "", start_time: "", end_time: "", class_type: "online", meeting_url: "", venue: "", description: "", is_published: false, is_public: true, status: "upcoming" });
  const [announcement, setAnnouncement] = reactExports.useState({ title: "", content: "", content_bn: "", is_pinned: false, is_active: true });
  const load = async () => {
    try {
      const [c, e, s, a] = await Promise.all([
        get("/classroom/courses/list.php", { status: "draft" }),
        get("/classroom/exams/list.php", { admin: "1" }),
        get("/classroom/schedules/list.php", { admin: "1" }),
        get("/classroom/announcements/list.php", { only_active: "false" })
      ]);
      setCourses(c.courses || []);
      setExams(e.exams || []);
      setClasses(s.schedules || []);
      setAnnouncements(a.announcements || []);
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not load classroom data.");
    }
  };
  reactExports.useEffect(() => {
    void load();
  }, []);
  const saveCourse = async () => {
    try {
      await post("/classroom/courses/save.php", course);
      ue.success("Course saved.");
      setCourse({ title: "", description: "", description_bn: "", category: "", difficulty: "beginner", status: "draft", instructor_id: 0 });
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save course.");
    }
  };
  const deleteCourse = async (id) => {
    if (!confirm("Delete this course?")) return;
    await post("/classroom/courses/delete.php", { id });
    await load();
  };
  const saveExam = async () => {
    try {
      await post("/classroom/exams/save.php", exam);
      ue.success("Exam saved.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save exam.");
    }
  };
  const saveClass = async () => {
    try {
      await post("/classroom/schedules/save.php", classRow);
      ue.success("Class saved.");
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save class.");
    }
  };
  const saveAnnouncement = async () => {
    try {
      await post("/classroom/announcements/save.php", announcement);
      ue.success("Announcement saved.");
      setAnnouncement({ title: "", content: "", content_bn: "", is_pinned: false, is_active: true });
      await load();
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not save announcement.");
    }
  };
  const deleteAnnouncement = async (id) => {
    if (!confirm("Delete this announcement?")) return;
    await post("/classroom/announcements/delete.php", { id });
    await load();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl space-y-6 p-4 sm:p-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-primary", children: "LMS" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-bold", children: "Classroom Management" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: ["courses", "exams", "classes", "announcements"].map((v) => /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: tab === v ? "default" : "outline", onClick: () => setTab(v), children: v === "courses" ? "Courses" : v === "exams" ? "Exams" : v === "classes" ? "Class Schedules" : "Announcements" }, v)) }),
    tab === "courses" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 lg:grid-cols-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Course" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Course title", value: course.title || "", onChange: (e) => setCourse({ ...course, title: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Description", value: course.description || "", onChange: (e) => setCourse({ ...course, description: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Description (Bangla)", value: course.description_bn || "", onChange: (e) => setCourse({ ...course, description_bn: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: course.difficulty, onValueChange: (v) => setCourse({ ...course, difficulty: v }), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "beginner", children: "Beginner" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "intermediate", children: "Intermediate" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "advanced", children: "Advanced" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: course.status, onValueChange: (v) => setCourse({ ...course, status: v }), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "draft", children: "Draft" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "published", children: "Published" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "archived", children: "Archived" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Category", value: course.category || "", onChange: (e) => setCourse({ ...course, category: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveCourse, children: "Save Course" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Courses" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-2", children: courses.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded border p-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "flex-1 text-left", onClick: () => setCourse({ ...c }), children: c.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: () => deleteCourse(c.id), children: "Delete" })
        ] }, c.id)) })
      ] })
    ] }),
    tab === "exams" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Exam schedules" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Exam title", value: exam.title || "", onChange: (e) => setExam({ ...exam, title: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Subject", value: exam.subject || "", onChange: (e) => setExam({ ...exam, subject: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: exam.exam_date || "", onChange: (e) => setExam({ ...exam, exam_date: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "time", value: exam.start_time || "", onChange: (e) => setExam({ ...exam, start_time: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: exam.duration_minutes || 60, onChange: (e) => setExam({ ...exam, duration_minutes: Number(e.target.value) }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Instructions", value: exam.instructions || "", onChange: (e) => setExam({ ...exam, instructions: e.target.value }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(exam.is_published), onCheckedChange: (v) => setExam({ ...exam, is_published: v }) }),
          "Published"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(exam.is_public), onCheckedChange: (v) => setExam({ ...exam, is_public: v }) }),
          "Public"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveExam, children: "Save Exam" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: exams.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "block w-full rounded border p-2 text-left", onClick: () => setExam({ ...e }), children: [
          e.title,
          " · ",
          e.exam_date
        ] }, e.id)) })
      ] })
    ] }),
    tab === "classes" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Class schedules" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Class title", value: classRow.title || "", onChange: (e) => setClassRow({ ...classRow, title: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Topic", value: classRow.topic || "", onChange: (e) => setClassRow({ ...classRow, topic: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Subject", value: classRow.subject || "", onChange: (e) => setClassRow({ ...classRow, subject: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Instructor", value: classRow.instructor_name || "", onChange: (e) => setClassRow({ ...classRow, instructor_name: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: classRow.class_date || "", onChange: (e) => setClassRow({ ...classRow, class_date: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "time", value: classRow.start_time || "", onChange: (e) => setClassRow({ ...classRow, start_time: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "time", value: classRow.end_time || "", onChange: (e) => setClassRow({ ...classRow, end_time: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: classRow.class_type, onValueChange: (v) => setClassRow({ ...classRow, class_type: v }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "online", children: "Online" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "offline", children: "Offline" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "recorded", children: "Recorded" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Meeting URL or venue", value: classRow.meeting_url || classRow.venue || "", onChange: (e) => setClassRow({ ...classRow, meeting_url: e.target.value, venue: e.target.value }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Description", value: classRow.description || "", onChange: (e) => setClassRow({ ...classRow, description: e.target.value }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(classRow.is_published), onCheckedChange: (v) => setClassRow({ ...classRow, is_published: v }) }),
          "Published"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(classRow.is_public), onCheckedChange: (v) => setClassRow({ ...classRow, is_public: v }) }),
          "Public"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveClass, children: "Save Class" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: classes.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "block w-full rounded border p-2 text-left", onClick: () => setClassRow({ ...c }), children: [
          c.topic || c.title,
          " · ",
          c.class_date
        ] }, c.id)) })
      ] })
    ] }),
    tab === "announcements" && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { children: "Announcements" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Announcement title", value: announcement.title || "", onChange: (e) => setAnnouncement({ ...announcement, title: e.target.value }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Course ID (optional)", type: "number", value: announcement.course_id || "", onChange: (e) => setAnnouncement({ ...announcement, course_id: e.target.value ? Number(e.target.value) : null }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Announcement content", value: announcement.content || "", onChange: (e) => setAnnouncement({ ...announcement, content: e.target.value }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { placeholder: "Announcement content (Bangla)", value: announcement.content_bn || "", onChange: (e) => setAnnouncement({ ...announcement, content_bn: e.target.value }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(announcement.is_pinned), onCheckedChange: (v) => setAnnouncement({ ...announcement, is_pinned: v }) }),
          "Pinned"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: Boolean(announcement.is_active), onCheckedChange: (v) => setAnnouncement({ ...announcement, is_active: v }) }),
          "Active"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveAnnouncement, children: "Save Announcement" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: announcements.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded border p-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "flex-1 text-left", onClick: () => setAnnouncement({ ...a }), children: a.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: "destructive", onClick: () => deleteAnnouncement(a.id), children: "Delete" })
        ] }, a.id)) })
      ] })
    ] })
  ] });
}
export {
  ClassroomManagementPage as default
};
