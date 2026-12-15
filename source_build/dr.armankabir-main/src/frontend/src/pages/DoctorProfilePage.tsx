import { useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, CalendarDays, Download, LoaderCircle } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { doctorProfileService, type DoctorProfile } from "@/services/doctorProfiles";

export default function DoctorProfilePage() {
  const { slug } = useParams({ strict: false }) as { slug: string };
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { language } = useLanguage();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    doctorProfileService.publicDetail(slug)
      .then((result) => {
        if (!active) return;
        setDoctor(result.doctor);
        document.title = `${result.doctor.name} — Doctor Profile | Dr. Arman Kabir Care`;
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Doctor profile unavailable.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><LoaderCircle className="size-6 animate-spin" /></div>;
  if (error || !doctor) return <main className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">Doctor profile unavailable</h1><p className="mt-3 text-muted-foreground">{error}</p></main>;

  const startAppointment = () => {
    window.location.href = `/Appointments?doctor=${encodeURIComponent(String(doctor.doctor_id ?? doctor.id ?? doctor.slug))}`;
  };
  const text = (english: string, banglaValue?: string) =>
    language === "bn" && banglaValue ? banglaValue : english;

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <article className="mx-auto max-w-5xl">
        <a href="/#doctors-section" className="mb-5 inline-flex text-sm font-semibold text-primary hover:underline">
          ← {language === "bn" ? "ডাক্তারের তালিকায় ফিরে যান" : "Back to Doctors"}
        </a>
        <Card className="overflow-hidden">
          <CardContent className="grid gap-6 p-6 md:grid-cols-[220px_1fr] md:p-8">
            {doctor.photograph_url
              ? <img src={doctor.photograph_url} alt={text(doctor.name, doctor.name_bn)} className="h-56 w-full rounded-2xl object-cover md:h-64" />
              : <div className="flex h-56 items-center justify-center rounded-2xl bg-primary/10 text-4xl font-bold text-primary md:h-64">{doctor.name.split(" ").slice(-2).map((word) => word[0]).join("")}</div>}
            <div className="space-y-3">
              <p className="text-sm font-medium text-primary">{text(doctor.designation || "Doctor", doctor.designation_bn)}</p>
              <h1 className="font-display text-3xl font-bold">{text(doctor.name, doctor.name_bn)}</h1>
              {doctor.specialty && <p className="text-lg text-primary">{text(doctor.specialty, doctor.specialty_bn)}</p>}
              {doctor.short_qualifications && <p className="text-muted-foreground">{text(doctor.short_qualifications, doctor.short_qualifications_bn)}</p>}
              {doctor.years_experience != null && <p className="text-sm text-muted-foreground">{doctor.years_experience} {language === "bn" ? "বছরের অভিজ্ঞতা" : "years of experience"}</p>}
              <Button onClick={startAppointment} className="mt-2"><CalendarDays className="mr-2 size-4" />{language === "bn" ? "অ্যাপয়েন্টমেন্ট বুক করুন" : "Book Appointment"}</Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {(doctor.full_bio || doctor.short_bio) && <Card><CardContent className="p-6"><h2 className="text-xl font-bold">{language === "bn" ? "ডাক্তারের সম্পর্কে" : "About the Doctor"}</h2><p className="mt-3 whitespace-pre-line text-muted-foreground">{text(doctor.full_bio || doctor.short_bio || "", doctor.full_bio_bn || doctor.short_bio_bn)}</p></CardContent></Card>}
          {(doctor.workplace || doctor.chamber_name || doctor.chamber_address || (doctor.chambers?.length ?? 0) > 0) && (
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold">{language === "bn" ? "হাসপাতাল ও চেম্বার" : "Hospital and Chambers"}</h2>
                <div className="mt-3 space-y-3 text-sm text-muted-foreground">
                  {doctor.workplace && <p className="flex gap-2"><Building2 className="mt-0.5 size-4 shrink-0" />{text(doctor.workplace, doctor.workplace_bn)}</p>}
                  {doctor.chambers?.map((chamber) => (
                    <div key={chamber.id} className="rounded-lg border p-3">
                      {chamber.name_en && <p className="font-semibold text-foreground">{language === "bn" && chamber.name_bn ? chamber.name_bn : chamber.name_en}</p>}
                      {chamber.address_en && <p className="whitespace-pre-line">{language === "bn" && chamber.address_bn ? chamber.address_bn : chamber.address_en}</p>}
                      {chamber.visiting_days && <p>{language === "bn" ? "ভিজিটিং দিন" : "Visiting days"}: {chamber.visiting_days}</p>}
                      {chamber.opens_at && chamber.closes_at && <p>{chamber.opens_at} – {chamber.closes_at}</p>}
                      {chamber.phone && <p>{chamber.phone}</p>}
                    </div>
                  ))}
                  {!doctor.chambers?.length && doctor.chamber_address && <p className="whitespace-pre-line">{text(doctor.chamber_address, doctor.chamber_address_bn)}</p>}
                </div>
              </CardContent>
            </Card>
          )}
          {doctor.appointment_instructions && <Card><CardContent className="p-6"><h2 className="text-xl font-bold">{language === "bn" ? "অ্যাপয়েন্টমেন্ট নির্দেশনা" : "Appointment Instructions"}</h2><p className="mt-3 whitespace-pre-line text-muted-foreground">{text(doctor.appointment_instructions, doctor.appointment_instructions_bn)}</p></CardContent></Card>}
          {doctor.cv?.pdf_path && <Card><CardContent className="p-6"><h2 className="text-xl font-bold">{language === "bn" ? "ডাক্তারের সিভি" : "Doctor CV"}</h2><a href={doctor.cv.pdf_path} target="_blank" rel="noreferrer"><Button className="mt-3" variant="outline"><Download className="mr-2 size-4" />{language === "bn" ? "সিভি দেখুন / ডাউনলোড" : "View / Download CV"}</Button></a></CardContent></Card>}
        </div>
      </article>
    </main>
  );
}
