import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Edit,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useSiteConfig } from "../hooks/useSiteConfig";
import type { Testimonial } from "../services/landing";
import { testimonialService, type AdminTestimonial } from "../services/testimonials";
import { useLanguage } from "../i18n/LanguageProvider";

function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange?: (v: number) => void;
}) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange?.(n)}
          className={`transition-colors ${
            onChange ? "cursor-pointer hover:scale-110" : "cursor-default"
          }`}
          aria-label={`Rate ${n} stars`}
        >
          <Star
            className={`w-4 h-4 ${
              n <= value
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/30"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

const emptyForm = {
  patientName: "",
  patientNameBn: "",
  displayName: "",
  isAnonymous: false,
  quote: "",
  quoteBn: "",
  rating: 5,
  date: "",
  consentStatus: "not_requested",
  consentMethod: "",
  consentAt: "",
  internalNotes: "",
};

export default function TestimonialsSection({
  isAdmin,
}: {
  isAdmin: boolean;
}) {
  const { language } = useLanguage();
  const {
    config,
    updateTestimonials,
    isSaving,
  } = useSiteConfig();
  const { heading } = config.testimonialsSection;
  const [editHeading, setEditHeading] = useState(false);
  const [headingDraft, setHeadingDraft] = useState(heading);
  const [headingDraftBn, setHeadingDraftBn] = useState(config.testimonialsSection.headingBn ?? "");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [databaseTestimonials, setDatabaseTestimonials] = useState<AdminTestimonial[]>([]);
  const [databaseLoading, setDatabaseLoading] = useState(false);
  const [databaseError, setDatabaseError] = useState("");
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [statusTab, setStatusTab] = useState("");
  const [search, setSearch] = useState("");
  const [testimonialSaving, setTestimonialSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const loadRequestRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadTestimonials = useCallback(async () => {
    const requestId = ++loadRequestRef.current;
    setDatabaseLoading(true);
    setDatabaseError("");
    try {
      if (isAdmin) {
        const result = await testimonialService.adminList(page, statusTab, debouncedSearch);
        if (requestId !== loadRequestRef.current) return;
        setDatabaseTestimonials(result.items);
        setTotal(result.total);
        try {
          const summaryResult = await testimonialService.summary();
          if (requestId === loadRequestRef.current) setSummary(summaryResult);
        } catch {
          // Summary is auxiliary; the list remains usable if it fails.
        }
      } else {
        const publicTestimonials = await testimonialService.publicList();
        if (requestId !== loadRequestRef.current) return;
        setDatabaseTestimonials(publicTestimonials as AdminTestimonial[]);
      }
    } catch (loadError) {
      if (requestId !== loadRequestRef.current) return;
      setDatabaseError(loadError instanceof Error ? loadError.message : "Could not load testimonials.");
    } finally {
      if (requestId === loadRequestRef.current) setDatabaseLoading(false);
    }
  }, [isAdmin, statusTab, debouncedSearch, page]);

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  useEffect(() => {
    setHeadingDraft(heading);
  }, [heading]);

  useEffect(() => {
    setHeadingDraftBn(config.testimonialsSection.headingBn ?? "");
  }, [config.testimonialsSection.headingBn]);

  const save = useCallback(
    async (list: Testimonial[]) => {
      void list;
      await loadTestimonials();
    },
    [loadTestimonials],
  );

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    const adminTestimonial = t as AdminTestimonial;
    setEditId(t.id);
    setForm({
      patientName: t.patientName,
      patientNameBn: t.patientNameBn ?? "",
      displayName: t.patientName,
      isAnonymous: false,
      quote: t.quote,
      quoteBn: t.quoteBn ?? "",
      rating: t.rating,
      date: t.date || "",
      consentStatus: adminTestimonial.consentStatus ?? "not_requested",
      consentMethod: "",
      consentAt: "",
      internalNotes: "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.patientName.trim() || !form.quote.trim()) {
      toast.error("Name and quote are required.");
      return;
    }
    setTestimonialSaving(true);
    if (editId) {
      try {
        await testimonialService.update({
          id: Number(editId),
          patientName: form.patientName,
          patientNameBn: form.patientNameBn,
          display_name: form.displayName,
          is_anonymous: form.isAnonymous,
          consent_status: form.consentStatus,
          consent_method: form.consentMethod,
          consent_at: form.consentAt,
          internal_notes: form.internalNotes,
          quote: form.quote,
          quoteBn: form.quoteBn,
          rating: form.rating,
          date: form.date,
        });
        await loadTestimonials();
        toast.success("Testimonial updated.");
      } catch (saveError) {
        toast.error(
          saveError instanceof Error
            ? `Could not update testimonial: ${saveError.message}`
            : "Could not update testimonial.",
        );
        return;
      } finally {
        setTestimonialSaving(false);
      }
    } else {
      try {
        await testimonialService.create({
          patientName: form.patientName,
          patientNameBn: form.patientNameBn,
          display_name: form.displayName,
          is_anonymous: form.isAnonymous,
          consent_status: form.consentStatus,
          consent_method: form.consentMethod,
          consent_at: form.consentAt,
          internal_notes: form.internalNotes,
          quote: form.quote,
          quoteBn: form.quoteBn,
          rating: form.rating,
          date: form.date,
          status: "draft",
        });
        await loadTestimonials();
        toast.success("Testimonial added.");
      } catch (saveError) {
        toast.error(
          saveError instanceof Error
            ? `Could not add testimonial: ${saveError.message}`
            : "Could not add testimonial.",
        );
        return;
      } finally {
        setTestimonialSaving(false);
      }
    }
    setDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Move this testimonial to trash?")) return;
    try {
      await testimonialService.remove(Number(id));
      await loadTestimonials();
      toast.success("Testimonial moved to trash.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? `Could not remove testimonial: ${saveError.message}`
          : "Could not remove testimonial.",
      );
    }
  };

  const saveHeading = async () => {
    const h = headingDraft.trim();
    try {
      await updateTestimonials({ heading: h, headingBn: headingDraftBn.trim() });
      setEditHeading(false);
      toast.success("Heading updated.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? `Could not update heading: ${saveError.message}`
          : "Could not update heading.",
      );
    }
  };

  return (
    <section
      id="testimonials"
      className="py-16 px-4 sm:px-6 bg-blue-50/40 border-y border-blue-100"
      data-ocid="testimonials.section"
    >
      <div className="max-w-6xl mx-auto">
        {databaseLoading && (
          <p className="mb-4 text-sm text-muted-foreground" role="status">
            Loading testimonials from the server…
          </p>
        )}
        {databaseError && (
          <p className="mb-4 text-sm text-destructive" role="alert">
            Could not load saved testimonials
            {`: ${databaseError}`}
          </p>
        )}
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-center justify-between flex-wrap gap-3 mb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
                <MessageSquareQuote className="w-5 h-5 text-amber-600" />
              </div>
              {editHeading ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={headingDraft}
                    onChange={(e) => setHeadingDraft(e.target.value)}
                    className="text-lg font-bold h-9 w-64"
                    data-ocid="testimonials.heading.input"
                    autoFocus
                  />
                  <Input
                    value={headingDraftBn}
                    onChange={(e) => setHeadingDraftBn(e.target.value)}
                    className="h-9 w-64"
                    style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
                    aria-label="Bangla testimonial heading"
                    lang="bn"
                  />
                  <Button
                    size="sm"
                    onClick={saveHeading}
                    disabled={isSaving || testimonialSaving}
                    data-ocid="testimonials.heading.save_button"
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditHeading(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {(isAdmin || language === "en") && (
                    <h2 className="font-display text-2xl font-bold text-foreground">
                      {heading}
                    </h2>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeadingDraft(heading);
                        setEditHeading(true);
                      }}
                      className="p-1 rounded hover:bg-muted transition-colors"
                      aria-label="Edit heading"
                      data-ocid="testimonials.heading.edit_button"
                    >
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  )}
                </div>
              )}
            </div>
            {isAdmin && (
              <Button
                size="sm"
                onClick={openAdd}
                className="gap-1.5"
                data-ocid="testimonials.add_button"
              >
                <Plus className="w-4 h-4" />
                Add Testimonial
              </Button>
            )}
            {!isAdmin && (
              <Button
                size="sm"
                onClick={() => { window.location.href = "/reviews"; }}
                className="gap-1.5"
                data-ocid="testimonials.write_review_button"
              >
                {language === "bn" ? "রিভিউ লিখুন" : "Write a Review"}
              </Button>
            )}
          </div>
          {language === "bn" && config.testimonialsSection.headingBn && !editHeading && (
            <p className="mt-1 text-lg text-foreground" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}>
              {config.testimonialsSection.headingBn}
            </p>
          )}
          <p className="text-muted-foreground text-sm">
            {databaseTestimonials.length > 0 ? "Real feedback from our patients." : ""}
          </p>
        </motion.div>

        {isAdmin && (
          <div className="mb-5 space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {[
                ["All", "total", ""],
                ["Pending", "pending", "pending"],
                ["Published", "published", "published"],
                ["Approved", "approved", "approved"],
                ["Draft", "draft", "draft"],
                ["Rejected", "rejected", "rejected"],
                ["Archived", "archived", "archived"],
                ["Trash", "trashed", "trashed"],
              ].map(([label, key, status]) => (
                <button key={label} type="button" onClick={() => setStatusTab(status)} className={`rounded-lg border p-3 text-left ${statusTab === status ? "border-primary bg-primary/5" : ""}`}>
                  <span className="block text-xs text-muted-foreground">{label}</span>
                  <span className="text-lg font-bold">{summary[key] ?? 0}</span>
                </button>
              ))}
            </div>
            <Input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search testimonials" placeholder="Search name or feedback" />
          </div>
        )}

        {/* Cards */}
        {databaseTestimonials.length === 0 ? (
          <div
            className="text-center py-16 text-muted-foreground"
            data-ocid="testimonials.empty_state"
          >
            <MessageSquareQuote className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No testimonials yet.</p>
            {isAdmin && (
              <Button size="sm" className="mt-4" onClick={openAdd}>
                Add First Testimonial
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {databaseTestimonials.map((t, idx) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                data-ocid={`testimonials.item.${idx + 1}`}
              >
                <Card className="h-full border border-amber-100 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-5 flex flex-col h-full">
                    <StarRating value={t.rating} />
                    <blockquote className={`mt-3 text-sm text-foreground/80 leading-relaxed flex-1 italic ${isAdmin || language === "en" ? "" : "hidden"}`}>
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                    {t.quoteBn && (isAdmin || language === "bn") && (
                      <blockquote className="mt-2 text-sm text-foreground/80 leading-relaxed" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}>
                        {t.quoteBn}
                      </blockquote>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {isAdmin || language === "en" ? t.patientName : (t.patientNameBn || t.patientName)}
                        </p>
                        {t.patientNameBn && (isAdmin || language === "bn") && <p className="text-sm text-muted-foreground" lang="bn">{t.patientNameBn}</p>}
                        {t.date && (
                          <p className="text-xs text-muted-foreground">
                            {new Date(t.date).toLocaleDateString("en-BD", {
                              year: "numeric",
                              month: "short",
                            })}
                          </p>
                        )}
                      </div>
                      {isAdmin && (
                        <div className="flex gap-1">
                          {t.status === "draft" && (
                            <button type="button" onClick={() => void testimonialService.status(Number(t.id), "submit_review").then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not submit."))} className="px-2 py-1 rounded text-xs border" aria-label="Submit testimonial for review">Submit</button>
                          )}
                          {t.status === "pending" && (
                            <>
                              <button type="button" onClick={() => void testimonialService.status(Number(t.id), "approve").then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not approve."))} className="px-2 py-1 rounded text-xs border" aria-label="Approve testimonial">Approve</button>
                              <button type="button" onClick={() => { const reason = window.prompt("Rejection reason"); if (reason) void testimonialService.status(Number(t.id), "reject", reason).then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not reject.")); }} className="px-2 py-1 rounded text-xs border" aria-label="Reject testimonial">Reject</button>
                            </>
                          )}
                          {t.status === "approved" && !t.isPublished && (
                            <button type="button" onClick={() => void testimonialService.status(Number(t.id), "publish").then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not publish."))} className="px-2 py-1 rounded text-xs border" aria-label="Publish testimonial">Publish</button>
                          )}
                          {t.status === "approved" && t.isPublished && (
                            <button type="button" onClick={() => void testimonialService.status(Number(t.id), "unpublish").then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not unpublish."))} className="px-2 py-1 rounded text-xs border" aria-label="Unpublish testimonial">Unpublish</button>
                          )}
                          {t.status === "approved" && t.isPublished && (
                            <button type="button" onClick={() => void testimonialService.status(Number(t.id), "archive").then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not archive."))} className="px-2 py-1 rounded text-xs border" aria-label="Archive testimonial">Archive</button>
                          )}
                          {t.status === "trashed" && (
                            <>
                              <button type="button" onClick={() => void testimonialService.restore(Number(t.id)).then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not restore."))} className="px-2 py-1 rounded text-xs border" aria-label="Restore testimonial">Restore</button>
                              <button type="button" onClick={() => { if (window.confirm("Permanently delete this testimonial? This cannot be undone.")) void testimonialService.permanentDelete(Number(t.id)).then(loadTestimonials).catch((e) => toast.error(e instanceof Error ? e.message : "Could not permanently delete.")); }} className="px-2 py-1 rounded text-xs border border-destructive text-destructive" aria-label="Permanently delete testimonial">Delete permanently</button>
                            </>
                          )}
                          {t.status !== "trashed" && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEdit(t)}
                                className="p-1.5 rounded hover:bg-muted transition-colors"
                                aria-label="Edit"
                                data-ocid={`testimonials.edit_button.${idx + 1}`}
                              >
                                <Edit className="w-3.5 h-3.5 text-primary" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(t.id)}
                                className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                                aria-label="Delete"
                                data-ocid={`testimonials.delete_button.${idx + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5 text-destructive" />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
        {isAdmin && total > 24 && (
          <div className="mt-5 flex items-center justify-between">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {Math.ceil(total / 24)}
            </span>
            <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / 24)} onClick={() => setPage((current) => current + 1)}>
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(v) => !v && setDialogOpen(false)}
      >
        <DialogContent className="max-w-md" data-ocid="testimonials.dialog">
          <DialogHeader>
            <DialogTitle>
              {editId ? "Edit Testimonial" : "Add Testimonial"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="t-name">Patient Name *</Label>
              <Input
                id="t-name"
                value={form.patientName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, patientName: e.target.value }))
                }
                placeholder="e.g. Rahim Uddin"
                data-ocid="testimonials.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-name-bn">Patient Name (Bangla)</Label>
              <Input
                id="t-name-bn"
                value={form.patientNameBn}
                onChange={(e) => setForm((f) => ({ ...f, patientNameBn: e.target.value }))}
                lang="bn"
                style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
              />
            </div>
            {isAdmin && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="t-display-name">Public display name</Label>
                  <Input id="t-display-name" value={form.displayName} onChange={(event) => setForm((f) => ({ ...f, displayName: event.target.value }))} />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isAnonymous} onChange={(event) => setForm((f) => ({ ...f, isAnonymous: event.target.checked }))} />
                  Display as "Verified Patient"
                </label>
              </>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="t-quote">Quote *</Label>
              <Textarea
                id="t-quote"
                value={form.quote}
                onChange={(e) =>
                  setForm((f) => ({ ...f, quote: e.target.value }))
                }
                placeholder="Patient's feedback..."
                rows={3}
                data-ocid="testimonials.quote.textarea"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-quote-bn">Quote (Bangla)</Label>
              <Textarea
                id="t-quote-bn"
                value={form.quoteBn}
                onChange={(e) => setForm((f) => ({ ...f, quoteBn: e.target.value }))}
                rows={3}
                lang="bn"
                style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Rating</Label>
              <StarRating
                value={form.rating}
                onChange={(v) => setForm((f) => ({ ...f, rating: v }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-date">Date (optional)</Label>
              <Input
                id="t-date"
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                data-ocid="testimonials.date.input"
              />
            </div>
            {isAdmin && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="t-consent">Consent status</Label>
                    <select id="t-consent" value={form.consentStatus} onChange={(event) => setForm((f) => ({ ...f, consentStatus: event.target.value }))} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                      <option value="not_requested">Not requested</option>
                      <option value="pending">Pending</option>
                      <option value="granted">Granted</option>
                      <option value="withdrawn">Withdrawn</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="t-consent-method">Consent method</Label>
                    <Input id="t-consent-method" value={form.consentMethod} onChange={(event) => setForm((f) => ({ ...f, consentMethod: event.target.value }))} placeholder="In person, signed form, phone" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t-consent-at">Consent date</Label>
                  <Input id="t-consent-at" type="datetime-local" value={form.consentAt} onChange={(event) => setForm((f) => ({ ...f, consentAt: event.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t-notes">Internal notes</Label>
                  <Textarea id="t-notes" value={form.internalNotes} onChange={(event) => setForm((f) => ({ ...f, internalNotes: event.target.value }))} rows={2} />
                </div>
              </>
            )}
            <div className="flex gap-3 pt-1">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setDialogOpen(false)}
                data-ocid="testimonials.cancel_button"
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleSave}
                disabled={isSaving}
                data-ocid="testimonials.submit_button"
              >
                {editId ? "Save Changes" : "Add Testimonial"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
