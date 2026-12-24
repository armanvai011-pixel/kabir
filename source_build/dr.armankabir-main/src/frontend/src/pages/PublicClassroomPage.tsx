import { useEffect, useState } from "react";
import { get } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Clock, GraduationCap } from "lucide-react";

interface PublicClassroomData {
  doctor_profile_id: number;
  doctor: { id: number; name: string; name_bn: string; slug: string };
  exams: Array<{ id:number; title:string; subject:string|null; exam_date:string; start_time:string; duration_minutes:number; instructions:string|null; status:string }>;
  schedules: Array<{ id:number; title:string; subject:string|null; topic:string|null; instructor_name:string|null; class_date:string; start_time:string; end_time:string; class_type:string; venue:string|null; description:string|null; status:string }>;
  announcements: Array<{ id:number; title:string; content:string; content_bn:string|null; is_pinned:number; created_at:string }>;
}

interface DoctorOption {
  id: number;
  name: string;
  name_bn: string;
  slug: string;
}

export default function PublicClassroomPage() {
  const [data, setData] = useState<PublicClassroomData|null>(null);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<number|null>(null);
  const [tab, setTab] = useState<"overview"|"schedules"|"announcements"|"exams">("overview");

  useEffect(() => {
    let active = true;
    get<{ doctors: DoctorOption[] }>("/doctor-profiles/public-list.php")
      .then((value) => {
        if (!active) return;
        const available = value.doctors ?? [];
        setDoctors(available);
        if (available.length) setSelectedDoctor((current) => current ?? available[0].id);
      })
      .catch(() => { if (active) setDoctors([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedDoctor) return;
    let active = true;
    get<PublicClassroomData>(`/classroom/public.php?doctor_profile_id=${selectedDoctor}`)
      .then((value) => { if (active) setData(value); })
      .catch(() => { if (active) setData(null); });
    return () => { active = false; };
  }, [selectedDoctor]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">Student LMS</p>
            <h1 className="text-3xl font-bold">{data?.doctor.name ?? "Public Classroom"}</h1>
          </div>
          <Button onClick={() => { window.location.href="/"; }}> <GraduationCap className="mr-2 size-4"/>Student Login / Join Classroom</Button>
        </header>

        {doctors.length > 1 && (
          <div className="mb-6 flex flex-wrap gap-2" aria-label="Choose a doctor classroom">
            {doctors.map((doctor) => (
              <Button
                key={doctor.id}
                type="button"
                variant={selectedDoctor === doctor.id ? "default" : "outline"}
                onClick={() => setSelectedDoctor(doctor.id)}
              >
                {doctor.name}
              </Button>
            ))}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-xl border bg-white p-2">
            {([
              ["overview","Overview"],["schedules","Class Schedule"],["announcements","Announcements"],["exams","Exam Schedule"]
            ] as const).map(([key,label]) => (
              <button key={key} type="button" onClick={() => setTab(key)} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${tab===key?"bg-primary text-primary-foreground":"hover:bg-muted"}`}>{label}</button>
            ))}
          </aside>
          <div className="space-y-6">
            {tab === "overview" && (
              <>
                <Card><CardHeader><CardTitle>Upcoming Exams</CardTitle></CardHeader><CardContent>{(data?.exams ?? []).length ? data?.exams.slice(0,5).map((exam) => <div key={exam.id} className="mb-2 rounded border p-3"><p className="font-medium">{exam.title}</p><p className="text-xs text-muted-foreground">{exam.subject || "General"} · {exam.exam_date} · {exam.start_time}</p></div>) : <p className="text-sm text-muted-foreground">No upcoming exams scheduled.</p>}</CardContent></Card>
                <Card><CardHeader><CardTitle>Announcements</CardTitle></CardHeader><CardContent>{(data?.announcements ?? []).length ? data?.announcements.slice(0,5).map((announcement) => <div key={announcement.id} className="mb-2 rounded border p-3"><p className="font-medium">{announcement.title}</p><p className="mt-1 text-sm text-muted-foreground">{announcement.content}</p></div>) : <p className="text-sm text-muted-foreground">No published announcements.</p>}</CardContent></Card>
              </>
            )}
            {tab === "schedules" && <Card><CardHeader><CardTitle>Class Schedule</CardTitle></CardHeader><CardContent>{(data?.schedules ?? []).length ? data?.schedules.map((item) => <div key={item.id} className="mb-3 rounded-xl border p-4"><p className="font-semibold">{item.topic || item.title}</p><p className="text-sm text-primary">{item.title}</p><p className="mt-2 text-sm text-muted-foreground">{item.instructor_name || "Instructor"} · {item.subject || "General"}</p><p className="mt-1 flex items-center gap-1 text-xs"><CalendarDays className="size-3"/>{item.class_date} <Clock className="ml-2 size-3"/>{item.start_time}–{item.end_time}</p>{item.venue && <p className="mt-1 text-xs">{item.venue}</p>}</div>) : <p className="text-sm text-muted-foreground">No published classes scheduled.</p>}</CardContent></Card>}
            {tab === "announcements" && <Card><CardHeader><CardTitle>Announcements</CardTitle></CardHeader><CardContent>{(data?.announcements ?? []).length ? data?.announcements.map((item) => <div key={item.id} className="mb-3 rounded-xl border p-4"><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.content}</p></div>) : <p className="text-sm text-muted-foreground">No published announcements.</p>}</CardContent></Card>}
            {tab === "exams" && <Card><CardHeader><CardTitle>Exam Schedule</CardTitle></CardHeader><CardContent>{(data?.exams ?? []).length ? data?.exams.map((exam) => <div key={exam.id} className="mb-3 rounded border p-4"><p className="font-semibold">{exam.title}</p><p className="text-sm">{exam.subject || "General"} · {exam.exam_date} · {exam.start_time}</p><p className="text-xs text-muted-foreground">{exam.duration_minutes} minutes · {exam.instructions || "No instructions added."}</p></div>) : <p className="text-sm text-muted-foreground">No exams scheduled.</p>}</CardContent></Card>}
          </div>
        </div>
      </div>
    </main>
  );
}
