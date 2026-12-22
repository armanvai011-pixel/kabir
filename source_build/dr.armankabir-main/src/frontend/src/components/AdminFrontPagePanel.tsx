import HeroPresentation from "@/components/HeroPresentation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { SiteConfigSaveStatus } from "@/hooks/useSiteConfig";
import { authService } from "@/services/auth";
import {
  normalizeHeroSection,
  validateHeroSection,
} from "@/services/heroSchema";
import type {
  AboutSection,
  EmergencyContact,
  FAQsSection,
  FooterSection,
  HeroSection,
  SiteConfig,
  SocialLink,
} from "@/services/landing";
import {
  type HeroSaveResponse,
  type HeroVersion,
  heroService,
} from "@/services/landing";
import {
  Megaphone,
  MinusCircle,
  Pencil,
  Phone,
  PlusCircle,
  RotateCcw,
  Settings,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

interface Props {
  config: SiteConfig;
  updateHero: (h: Partial<HeroSection>) => void;
  updateAbout: (a: Partial<AboutSection>) => void;
  updateFooter: (f: Partial<FooterSection>) => void;
  updateEmergencyContacts: (c: EmergencyContact[]) => void;
  updateFAQs: (section: Partial<FAQsSection>) => Promise<unknown>;
  resetSection: (s: keyof SiteConfig) => Promise<void>;
  saveStatus: SiteConfigSaveStatus;
  allowPasswordChange?: boolean;
  canManageHero?: boolean;
  registerHeroFlush?: (flush: (() => Promise<void>) | null) => void;
}

// ──── Hero Tab ────────────────────────────────────────────────────────────────
function HeroTab({
  config,
  registerHeroFlush,
}: Pick<Props, "config" | "registerHeroFlush">) {
  const [h, setH] = useState<HeroSection>(() => normalizeHeroSection(config.heroSection));
  const [previewMode, setPreviewMode] = useState<"desktop"|"mobile">("desktop");
  const [publishing, setPublishing] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "pending" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [versions, setVersions] = useState<HeroVersion[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<HeroVersion | null>(null);
  const hRef = useRef(h);
  const revisionRef = useRef(0);
  const dirtyRef = useRef(false);
  const saveTimer = useRef<number | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  hRef.current = h;

  useEffect(() => {
    void heroService.loadAdmin()
      .then((result) => {
        const draft = normalizeHeroSection(result.draft);
        setH(draft);
        hRef.current = draft;
        revisionRef.current = draft.revision ?? 0;
      })
      .catch((error) => {
        setSaveState("error");
        setSaveError(error instanceof Error ? error.message : "Could not load the Hero draft.");
      })
      .finally(() => setDraftReady(true));
  }, []);

  const saveLatest = useCallback(() => {
    const operation = saveQueue.current.then(async () => {
      const snapshot = hRef.current;
      const expectedRevision = revisionRef.current;
      const validationError = validateHeroSection(snapshot);
      if (validationError) {
        dirtyRef.current = true;
        setSaveState("error");
        setSaveError(validationError);
        throw new Error(validationError);
      }
      setSaveState("saving");
      try {
        const result = await heroService.saveDraft(snapshot, expectedRevision);
        const saved = normalizeHeroSection(result.hero);
        revisionRef.current = saved.revision ?? expectedRevision + 1;
        if (hRef.current === snapshot) {
          dirtyRef.current = false;
          setSaveState("saved");
          setLastSavedAt(saved.updated_at ?? new Date().toISOString());
        } else {
          setSaveState("pending");
        }
        setSaveError("");
      } catch (error) {
        dirtyRef.current = true;
        setSaveState("error");
        setSaveError(error instanceof Error ? error.message : "Could not save the Hero draft.");
        throw error;
      }
    });
    saveQueue.current = operation.catch(() => undefined);
    return operation;
  }, []);

  const updateDraft = (patch: Partial<HeroSection>) => {
    setH((current) => {
      const next = { ...current, ...patch };
      hRef.current = next;
      dirtyRef.current = true;
      setSaveState("pending");
      setSaveError("");
      return next;
    });
    if (saveTimer.current) clearTimeout(saveTimer.current);
    if (draftReady) {
      saveTimer.current = window.setTimeout(() => {
        void saveLatest().catch(() => undefined);
      }, 600);
    }
  };

  const flushPending = useCallback(async () => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    if (dirtyRef.current) await saveLatest();
  }, [saveLatest]);

  useEffect(() => {
    registerHeroFlush?.(flushPending);
    return () => registerHeroFlush?.(null);
  }, [flushPending, registerHeroFlush]);

  useEffect(() => {
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, []);

  const runProtectedAction = async (
    action: () => Promise<HeroSaveResponse>,
    onSuccess: (result: HeroSaveResponse) => void,
  ) => {
    await flushPending();
    const result = await action();
    onSuccess(result);
  };

  const publishHero = async () => {
    setPublishing(true);
    try {
      await runProtectedAction(
        () => heroService.publish(revisionRef.current),
        (result) => {
          const published = normalizeHeroSection(result.hero);
          setH(published);
          hRef.current = published;
          revisionRef.current = published.revision ?? revisionRef.current;
          dirtyRef.current = false;
          setSaveState("saved");
          setLastSavedAt(published.updated_at ?? new Date().toISOString());
        },
      );
      toast.success("Hero published.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not publish Hero.";
      if (/changed elsewhere|reload|409|conflict/i.test(message)) {
        try {
          const latest = await heroService.loadAdmin();
          const draft = normalizeHeroSection(latest.draft);
          setH(draft);
          hRef.current = draft;
          revisionRef.current = draft.revision ?? revisionRef.current;
          dirtyRef.current = false;
          setSaveState("saved");
        } catch {
          // Keep the current draft visible if the reconciliation request fails.
        }
        toast.error("Conflict detected. The latest server draft was loaded; review it before retrying.");
      } else {
        toast.error(message);
      }
    } finally {
      setPublishing(false);
    }
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      await flushPending();
      const result = await heroService.loadHistory();
      setVersions(result.versions);
      setHistoryOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load Hero history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const restoreVersion = async (version: HeroVersion) => {
    if (!window.confirm(`Restore version ${version.version_number} as a draft? The published Hero will not change.`)) return;
    try {
      await runProtectedAction(
        () => heroService.restore(version.id, revisionRef.current),
        (result) => {
          const restored = normalizeHeroSection(result.hero);
          setH(restored);
          hRef.current = restored;
          revisionRef.current = restored.revision ?? revisionRef.current;
          dirtyRef.current = false;
          setSaveState("saved");
          setSelectedVersion(null);
          setHistoryOpen(false);
        },
      );
      toast.success(`Version ${version.version_number} restored as a draft.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not restore the Hero version.");
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[390px_minmax(0,1fr)]">
      <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => void publishHero()} disabled={publishing}>{publishing ? "Publishing…" : "Publish"}</Button>
          <Button size="sm" variant="outline" disabled={!draftReady || saveState === "saving"} onClick={() => void saveLatest().then(() => toast.success("Hero draft saved")).catch(() => undefined)}>Save Draft</Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              sessionStorage.setItem("heroFullDraftPreview", JSON.stringify(hRef.current));
              window.open("/?hero_preview=1", "_blank", "noopener,noreferrer");
            }}
          >
            Unpublished Draft Preview
          </Button>
          <Button size="sm" variant="outline" disabled={publishing} onClick={() => void runProtectedAction(() => heroService.unpublish(revisionRef.current), () => undefined).then(() => toast.success("Hero unpublished")).catch((error) => toast.error(error instanceof Error ? error.message : "Could not unpublish"))}>Unpublish</Button>
          <Button size="sm" variant="ghost" onClick={() => {
            if (!window.confirm("Reset the draft to system defaults? Published content will not change.")) return;
            void runProtectedAction(() => heroService.resetDraft(revisionRef.current), (result) => {
              const reset = normalizeHeroSection(result.hero);
              setH(reset);
              hRef.current = reset;
              revisionRef.current = reset.revision ?? revisionRef.current;
              dirtyRef.current = false;
            }).then(() => toast.success("Hero draft reset")).catch((error) => toast.error(error instanceof Error ? error.message : "Reset failed"));
          }}><RotateCcw className="mr-1 size-3" />Reset Draft</Button>
          <Button size="sm" variant="outline" disabled={historyLoading} onClick={() => void loadHistory()}>{historyLoading ? "Loading…" : "Version History"}</Button>
        </div>
        <output aria-live="polite" className="block rounded-lg border px-3 py-2 text-xs">
          {saveState === "pending" && "Unsaved changes"}
          {saveState === "saving" && "Saving…"}
          {saveState === "saved" && `Saved${lastSavedAt ? ` at ${new Date(lastSavedAt).toLocaleTimeString()}` : ""}`}
          {saveState === "error" && (
            <span className="text-destructive">
              Save failed: {saveError}{" "}
              <button type="button" className="font-semibold underline" onClick={() => void saveLatest().catch(() => undefined)}>Retry</button>
            </span>
          )}
        </output>
        <div className="space-y-1.5">
          <Label>Hero language</Label>
          <select className="h-10 w-full rounded-md border px-3 text-sm" value={h.language ?? "en"} onChange={(e)=>updateDraft({language:e.target.value as "en"|"bn"})}>
            <option value="en">English</option>
            <option value="bn">বাংলা</option>
          </select>
        </div>
        <p className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800">
          Only text and language are editable. Portraits, icons, colours, spacing and layout are fixed.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Intro badge (English)</Label><Input value={h.introBadgeEn ?? ""} onChange={(e)=>updateDraft({introBadgeEn:e.target.value})}/></div>
          <div><Label>Intro badge (Bangla)</Label><Input lang="bn" value={h.introBadgeBn ?? ""} onChange={(e)=>updateDraft({introBadgeBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Appointment destination</Label><Input value={h.cta1Destination ?? "#appointments"} onChange={(e)=>updateDraft({cta1Destination:e.target.value})}/></div>
          <div><Label>Emergency destination</Label><Input value={h.cta2Destination ?? "#emergency"} onChange={(e)=>updateDraft({cta2Destination:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Main heading (English)</Label><Textarea rows={2} value={h.taglineEn} onChange={(e)=>updateDraft({taglineEn:e.target.value})}/></div>
          <div><Label>Main heading (Bangla)</Label><Textarea rows={2} lang="bn" value={h.taglineBn} onChange={(e)=>updateDraft({taglineBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Consultation heading (English)</Label><Input value={h.subheadingEn} onChange={(e)=>updateDraft({subheadingEn:e.target.value})}/></div>
          <div><Label>Consultation heading (Bangla)</Label><Input lang="bn" value={h.subheadingBn} onChange={(e)=>updateDraft({subheadingBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Clinic motto (English)</Label><Input value={h.heroTaglineEn ?? ""} onChange={(e)=>updateDraft({heroTaglineEn:e.target.value})}/></div>
          <div><Label>Clinic motto (Bangla)</Label><Input lang="bn" value={h.heroTaglineBn ?? ""} onChange={(e)=>updateDraft({heroTaglineBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Description (English)</Label><Textarea rows={3} value={h.heroDescriptionEn ?? ""} onChange={(e)=>updateDraft({heroDescriptionEn:e.target.value})}/></div>
          <div><Label>Description (Bangla)</Label><Textarea rows={3} lang="bn" value={h.heroDescriptionBn ?? ""} onChange={(e)=>updateDraft({heroDescriptionBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Appointment label (English)</Label><Input value={h.cta1Label} onChange={(e)=>updateDraft({cta1Label:e.target.value})}/></div>
          <div><Label>Appointment label (Bangla)</Label><Input lang="bn" value={h.cta1LabelBn} onChange={(e)=>updateDraft({cta1LabelBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Emergency label (English)</Label><Input value={h.cta2Label} onChange={(e)=>updateDraft({cta2Label:e.target.value})}/></div>
          <div><Label>Emergency label (Bangla)</Label><Input lang="bn" value={h.cta2LabelBn} onChange={(e)=>updateDraft({cta2LabelBn:e.target.value})}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Patient-care card (English)</Label><Input value={h.patientCareTextEn ?? ""} onChange={(e)=>updateDraft({patientCareTextEn:e.target.value})}/></div>
          <div><Label>Patient-care card (Bangla)</Label><Input lang="bn" value={h.patientCareTextBn ?? ""} onChange={(e)=>updateDraft({patientCareTextBn:e.target.value})}/></div>
        </div>
        {[
          { index: 1, label: "Professional consultation" },
          { index: 2, label: "Patient-focused approach" },
          { index: 3, label: "Easy appointments" },
        ].map(({ index, label }) => {
          const englishKey = `service${index}LabelEn` as const;
          const banglaKey = `service${index}LabelBn` as const;
          return (
            <div className="grid grid-cols-2 gap-3" key={index}>
              <div><Label>{label} (English)</Label><Input value={h[englishKey] ?? ""} onChange={(e)=>updateDraft({[englishKey]:e.target.value})}/></div>
              <div><Label>{label} (Bangla)</Label><Input lang="bn" value={h[banglaKey] ?? ""} onChange={(e)=>updateDraft({[banglaKey]:e.target.value})}/></div>
            </div>
          );
        })}
      </div>
      <div className="min-w-0 rounded-xl border bg-muted/30 p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">Live preview</p><div className="flex gap-2"><Button size="sm" variant={previewMode==="desktop"?"default":"outline"} onClick={()=>setPreviewMode("desktop")}>Desktop</Button><Button size="sm" variant={previewMode==="mobile"?"default":"outline"} onClick={()=>setPreviewMode("mobile")}>Mobile</Button></div></div>
        <div className={previewMode==="mobile"?"mx-auto max-w-[390px] overflow-hidden rounded-xl border shadow-lg":"w-full overflow-hidden rounded-xl border shadow-lg"}><HeroPresentation hero={h} preview language={h.language ?? "en"} /></div>
      </div>
      {historyOpen && (
        <div className="lg:col-span-2 space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Version history</p>
            <Button size="sm" variant="ghost" onClick={() => { setHistoryOpen(false); setSelectedVersion(null); }}>Close</Button>
          </div>
          <div className="grid gap-3 md:grid-cols-[260px_1fr]">
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {versions.map((version) => (
                <button type="button" key={version.id} className="w-full rounded-lg border p-3 text-left text-xs hover:bg-muted" onClick={() => setSelectedVersion(version)}>
                  <strong>Version {version.version_number}</strong>
                  <span className="block text-muted-foreground">{version.created_at} · {version.created_actor.name ?? version.created_actor.role}</span>
                  <span className="block">{version.change_description ?? "Published Hero"}</span>
                </button>
              ))}
              {versions.length === 0 && <p className="text-sm text-muted-foreground">No published versions yet.</p>}
            </div>
            {selectedVersion?.hero ? (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-lg border"><HeroPresentation hero={selectedVersion.hero} preview language={selectedVersion.hero.language ?? "en"} /></div>
                <Button size="sm" onClick={() => void restoreVersion(selectedVersion)}>Restore as draft</Button>
              </div>
            ) : <p className="text-sm text-muted-foreground">Select a version to preview it.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// ──── About Tab ───────────────────────────────────────────────────────────────
function AboutTab({
  config,
  updateAbout,
  resetSection,
}: Pick<Props, "config" | "updateAbout" | "resetSection">) {
  const a = config.aboutSection;
  const [newSpec, setNewSpec] = useState("");
  const [newSpecBn, setNewSpecBn] = useState("");
  const [newAffil, setNewAffil] = useState("");
  const [newAffilBn, setNewAffilBn] = useState("");

  const addSpecialty = () => {
    if (!newSpec.trim()) return;
    updateAbout({ specialties: [...a.specialties, newSpec.trim()] });
    setNewSpec("");
  };
  const removeSpecialty = (i: number) => {
    updateAbout({ specialties: a.specialties.filter((_, idx) => idx !== i) });
  };
  const addSpecialtyBn = () => {
    if (!newSpecBn.trim()) return;
    updateAbout({ specialtiesBn: [...(a.specialtiesBn ?? []), newSpecBn.trim()] });
    setNewSpecBn("");
  };
  const removeSpecialtyBn = (i: number) => {
    updateAbout({ specialtiesBn: (a.specialtiesBn ?? []).filter((_, idx) => idx !== i) });
  };
  const addAffil = () => {
    if (!newAffil.trim()) return;
    updateAbout({ affiliations: [...a.affiliations, newAffil.trim()] });
    setNewAffil("");
  };
  const removeAffil = (i: number) => {
    updateAbout({ affiliations: a.affiliations.filter((_, idx) => idx !== i) });
  };
  const addAffilBn = () => {
    if (!newAffilBn.trim()) return;
    updateAbout({ affiliationsBn: [...(a.affiliationsBn ?? []), newAffilBn.trim()] });
    setNewAffilBn("");
  };
  const removeAffilBn = (i: number) => {
    updateAbout({ affiliationsBn: (a.affiliationsBn ?? []).filter((_, idx) => idx !== i) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">About section content</p>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={a.visible}
              onChange={(e) => updateAbout({ visible: e.target.checked })}
              className="rounded"
              data-ocid="admin_panel.about.visible.checkbox"
            />
            Show section
          </label>
          <Button
            size="sm"
            variant="ghost"
            className="gap-1 text-xs"
            onClick={() => {
              resetSection("aboutSection");
              toast.success("About section reset.");
            }}
            data-ocid="admin_panel.about.reset_button"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Clinic Name (EN)</Label>
          <Input
            value={a.clinicNameEn}
            onChange={(e) => updateAbout({ clinicNameEn: e.target.value })}
            data-ocid="admin_panel.about.clinic_name_en.input"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Clinic Name (বাংলা)</Label>
          <Input
            value={a.clinicNameBn}
            onChange={(e) => updateAbout({ clinicNameBn: e.target.value })}
            style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
            data-ocid="admin_panel.about.clinic_name_bn.input"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Description (English)</Label>
        <Textarea
          rows={2}
          value={a.descriptionEn}
          onChange={(e) => updateAbout({ descriptionEn: e.target.value })}
          data-ocid="admin_panel.about.desc_en.textarea"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Description (Bangla)</Label>
        <Textarea
          rows={2}
          value={a.descriptionBn}
          onChange={(e) => updateAbout({ descriptionBn: e.target.value })}
          style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
          data-ocid="admin_panel.about.desc_bn.textarea"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Years Exp.</Label>
          <Input
            type="number"
            min={0}
            value={a.yearsExperience}
            onChange={(e) =>
              updateAbout({ yearsExperience: Number(e.target.value) })
            }
            data-ocid="admin_panel.about.years.input"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Patient Count</Label>
          <Input
            value={a.patientCount}
            onChange={(e) => updateAbout({ patientCount: e.target.value })}
            data-ocid="admin_panel.about.patients.input"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Doctors</Label>
          <Input
            type="number"
            min={1}
            value={a.doctorCount}
            onChange={(e) =>
              updateAbout({ doctorCount: Number(e.target.value) })
            }
            data-ocid="admin_panel.about.doctors.input"
          />
        </div>
      </div>

      {/* Specialties */}
      <div className="space-y-2">
        <Label className="text-xs">Specialties</Label>
        <div className="flex flex-wrap gap-1.5">
          {a.specialties.map((s, i) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full"
            >
              {s}
              <button
                type="button"
                onClick={() => removeSpecialty(i)}
                aria-label="Remove"
                className="hover:text-destructive"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newSpec}
            onChange={(e) => setNewSpec(e.target.value)}
            placeholder="Add specialty..."
            className="h-8 text-xs"
            onKeyDown={(e) => e.key === "Enter" && addSpecialty()}
            data-ocid="admin_panel.about.specialty.input"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addSpecialty}
            data-ocid="admin_panel.about.specialty.add_button"
          >
            <PlusCircle className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Specialties (Bangla)</Label>
        <div className="flex flex-wrap gap-1.5">
          {(a.specialtiesBn ?? []).map((specialty, index) => (
            <span key={`${specialty}-${index}`} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full" lang="bn">
              {specialty}
              <button type="button" onClick={() => removeSpecialtyBn(index)} aria-label="Remove" className="hover:text-destructive"><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newSpecBn}
            onChange={(e) => setNewSpecBn(e.target.value)}
            placeholder="বিশেষত্ব যোগ করুন"
            className="h-8 text-xs"
            style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
            onKeyDown={(e) => e.key === "Enter" && addSpecialtyBn()}
          />
          <Button type="button" size="sm" variant="outline" onClick={addSpecialtyBn}><PlusCircle className="w-4 h-4" /></Button>
        </div>
      </div>

      {/* Affiliations */}
      <div className="space-y-2">
        <Label className="text-xs">Affiliations</Label>
        <div className="flex flex-wrap gap-1.5">
          {a.affiliations.map((af, i) => (
            <span
              key={af}
              className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full border border-blue-100"
            >
              🏥 {af}
              <button
                type="button"
                onClick={() => removeAffil(i)}
                aria-label="Remove"
                className="hover:text-destructive"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newAffil}
            onChange={(e) => setNewAffil(e.target.value)}
            placeholder="Add affiliation..."
            className="h-8 text-xs"
            onKeyDown={(e) => e.key === "Enter" && addAffil()}
            data-ocid="admin_panel.about.affil.input"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addAffil}
            data-ocid="admin_panel.about.affil.add_button"
          >
            <PlusCircle className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Affiliations (Bangla)</Label>
        <div className="flex flex-wrap gap-1.5">
          {(a.affiliationsBn ?? []).map((affiliation, index) => (
            <span key={`${affiliation}-${index}`} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full border border-blue-100" lang="bn">
              {affiliation}
              <button type="button" onClick={() => removeAffilBn(index)} aria-label="Remove" className="hover:text-destructive"><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newAffilBn}
            onChange={(e) => setNewAffilBn(e.target.value)}
            placeholder="প্রতিষ্ঠানের নাম যোগ করুন"
            className="h-8 text-xs"
            style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
            onKeyDown={(e) => e.key === "Enter" && addAffilBn()}
          />
          <Button type="button" size="sm" variant="outline" onClick={addAffilBn}><PlusCircle className="w-4 h-4" /></Button>
        </div>
      </div>
    </div>
  );
}

// ──── Emergency Tab ───────────────────────────────────────────────────────────
function EmergencyTab({
  config,
  updateEmergencyContacts,
  resetSection,
}: Pick<Props, "config" | "updateEmergencyContacts" | "resetSection">) {
  const contacts = config.emergencyContacts;

  const update = (idx: number, field: keyof EmergencyContact, val: string) => {
    const updated = contacts.map((c, i) =>
      i === idx ? { ...c, [field]: val } : c,
    );
    updateEmergencyContacts(updated);
  };

  const addContact = () => {
    updateEmergencyContacts([
      ...contacts,
        { doctorName: "", doctorNameBn: "", whatsappNumber: "", prefilledMessage: "", prefilledMessageBn: "" },
    ]);
  };

  const removeContact = (idx: number) => {
    updateEmergencyContacts(contacts.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Emergency WhatsApp contacts
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1 text-xs"
            onClick={addContact}
            data-ocid="admin_panel.emergency.add_button"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="gap-1 text-xs"
            onClick={() => {
              resetSection("emergencyContacts");
              toast.success("Emergency contacts reset.");
            }}
            data-ocid="admin_panel.emergency.reset_button"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </Button>
        </div>
      </div>

      {contacts.map((c, idx) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: admin-only panel, order doesn't change dynamically
          key={idx}
          className="border border-border rounded-xl p-3 space-y-2 relative"
          data-ocid={`admin_panel.emergency.item.${idx + 1}`}
        >
          <button
            type="button"
            onClick={() => removeContact(idx)}
            className="absolute top-2 right-2 p-1 rounded hover:bg-destructive/10"
            aria-label="Remove contact"
            data-ocid={`admin_panel.emergency.delete_button.${idx + 1}`}
          >
            <MinusCircle className="w-4 h-4 text-destructive" />
          </button>
          <div className="space-y-1.5">
            <Label className="text-xs">Doctor Name</Label>
            <Input
              value={c.doctorName}
              onChange={(e) => update(idx, "doctorName", e.target.value)}
              placeholder="Dr. Name"
              className="h-8 text-xs"
              data-ocid={`admin_panel.emergency.name.input.${idx + 1}`}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Doctor Name (Bangla)</Label>
            <Input
              value={c.doctorNameBn ?? ""}
              onChange={(e) => update(idx, "doctorNameBn", e.target.value)}
              lang="bn"
              style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
              className="h-8 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">
              WhatsApp Number (international, no +)
            </Label>
            <Input
              value={c.whatsappNumber}
              onChange={(e) => update(idx, "whatsappNumber", e.target.value)}
              placeholder="8801XXXXXXXXX"
              className="h-8 text-xs"
              data-ocid={`admin_panel.emergency.number.input.${idx + 1}`}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Pre-filled Message</Label>
            <Input
              value={c.prefilledMessage}
              onChange={(e) => update(idx, "prefilledMessage", e.target.value)}
              placeholder="Hello Doctor..."
              className="h-8 text-xs"
              data-ocid={`admin_panel.emergency.msg.input.${idx + 1}`}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Pre-filled Message (Bangla)</Label>
            <Input
              value={c.prefilledMessageBn ?? ""}
              onChange={(e) => update(idx, "prefilledMessageBn", e.target.value)}
              lang="bn"
              style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
              className="h-8 text-xs"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ──── Footer Tab ──────────────────────────────────────────────────────────────
function FooterTab({
  config,
  updateFooter,
  resetSection,
}: Pick<Props, "config" | "updateFooter" | "resetSection">) {
  const f = config.footerSection;
  const [newLink, setNewLink] = useState<SocialLink>({
    label: "",
    url: "",
    icon: "🔗",
  });

  const addLink = () => {
    if (!newLink.label.trim() || !newLink.url.trim()) return;
    updateFooter({ socialLinks: [...f.socialLinks, { ...newLink }] });
    setNewLink({ label: "", url: "", icon: "🔗" });
  };

  const removeLink = (i: number) => {
    updateFooter({ socialLinks: f.socialLinks.filter((_, idx) => idx !== i) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Footer text and links</p>
        <Button
          size="sm"
          variant="ghost"
          className="gap-1 text-xs"
          onClick={() => {
            resetSection("footerSection");
            toast.success("Footer reset.");
          }}
          data-ocid="admin_panel.footer.reset_button"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Address (English)</Label>
          <Input
            value={f.addressEn}
            onChange={(e) => updateFooter({ addressEn: e.target.value })}
            data-ocid="admin_panel.footer.address_en.input"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Address (Bangla)</Label>
          <Input
            value={f.addressBn}
            onChange={(e) => updateFooter({ addressBn: e.target.value })}
            style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
            data-ocid="admin_panel.footer.address_bn.input"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Phone</Label>
          <Input
            value={f.phone}
            onChange={(e) => updateFooter({ phone: e.target.value })}
            data-ocid="admin_panel.footer.phone.input"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Email</Label>
          <Input
            type="email"
            value={f.email}
            onChange={(e) => updateFooter({ email: e.target.value })}
            data-ocid="admin_panel.footer.email.input"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Opening Hours</Label>
        <Input
          value={f.openingHours}
          onChange={(e) => updateFooter({ openingHours: e.target.value })}
          placeholder="e.g. Sat–Thu: 9 AM – 8 PM"
          data-ocid="admin_panel.footer.hours.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Opening Hours (Bangla)</Label>
        <Input
          value={f.openingHoursBn ?? ""}
          onChange={(e) => updateFooter({ openingHoursBn: e.target.value })}
          style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Copyright Text (Bangla)</Label>
        <Input
          value={f.copyrightTextBn ?? ""}
          onChange={(e) => updateFooter({ copyrightTextBn: e.target.value })}
          style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }}
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Copyright Text</Label>
        <Input
          value={f.copyrightText}
          onChange={(e) => updateFooter({ copyrightText: e.target.value })}
          data-ocid="admin_panel.footer.copyright.input"
        />
      </div>

      {/* Social Links */}
      <div className="space-y-2">
        <Label className="text-xs">Social / Quick Links</Label>
        {f.socialLinks.map((link, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: social links list in admin panel
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="text-base">{link.icon}</span>
            <span className="flex-1 truncate font-medium">{link.label}</span>
            <span className="text-muted-foreground truncate max-w-[120px]">
              {link.url}
            </span>
            <button
              type="button"
              onClick={() => removeLink(i)}
              aria-label="Remove"
              className="text-destructive hover:bg-destructive/10 p-1 rounded"
              data-ocid={`admin_panel.footer.social.delete.${i + 1}`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <div className="grid grid-cols-3 gap-2 mt-2">
          <Input
            value={newLink.icon}
            onChange={(e) =>
              setNewLink((l) => ({ ...l, icon: e.target.value }))
            }
            placeholder="🔗"
            className="h-8 text-xs"
          />
          <Input
            value={newLink.label}
            onChange={(e) =>
              setNewLink((l) => ({ ...l, label: e.target.value }))
            }
            placeholder="Label"
            className="h-8 text-xs"
            data-ocid="admin_panel.footer.social_label.input"
          />
          <Input
            value={newLink.url}
            onChange={(e) => setNewLink((l) => ({ ...l, url: e.target.value }))}
            placeholder="https://..."
            className="h-8 text-xs"
            data-ocid="admin_panel.footer.social_url.input"
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full gap-1 text-xs"
          onClick={addLink}
          data-ocid="admin_panel.footer.social.add_button"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Add Link
        </Button>
      </div>
    </div>
  );
}

function FAQsTab({ config, updateFAQs }: Pick<Props, "config" | "updateFAQs">) {
  const [headingEditing, setHeadingEditing] = useState(false);
  const [headingDraft, setHeadingDraft] = useState(config.faqsSection.heading);
  const [headingBnDraft, setHeadingBnDraft] = useState(config.faqsSection.headingBn ?? "");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [questionDraft, setQuestionDraft] = useState("");
  const [questionBnDraft, setQuestionBnDraft] = useState("");
  const [answerDraft, setAnswerDraft] = useState("");
  const [answerBnDraft, setAnswerBnDraft] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newQuestionBn, setNewQuestionBn] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [newAnswerBn, setNewAnswerBn] = useState("");
  const [saving, setSaving] = useState(false);

  const saveFAQs = async (faqs: FAQsSection["faqs"]) => {
    setSaving(true);
    try {
      await updateFAQs({ faqs });
      toast.success("FAQs saved.");
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save FAQs.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveHeading = async () => {
    setSaving(true);
    try {
      await updateFAQs({ heading: headingDraft.trim(), headingBn: headingBnDraft.trim() });
      setHeadingEditing(false);
      toast.success("FAQ heading saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save heading.");
    } finally {
      setSaving(false);
    }
  };

  const addFAQ = async () => {
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    const saved = await saveFAQs([
      ...config.faqsSection.faqs,
      {
        id: Date.now().toString(36),
        question: newQuestion.trim(),
        questionBn: newQuestionBn.trim(),
        answer: newAnswer.trim(),
        answerBn: newAnswerBn.trim(),
      },
    ]);
    if (saved) {
      setNewQuestion("");
      setNewQuestionBn("");
      setNewAnswer("");
      setNewAnswerBn("");
    }
  };

  const saveEdit = async () => {
    if (!editingId || !questionDraft.trim() || !answerDraft.trim()) return;
    const saved = await saveFAQs(
      config.faqsSection.faqs.map((faq) =>
        faq.id === editingId
          ? { ...faq, question: questionDraft.trim(), questionBn: questionBnDraft.trim(), answer: answerDraft.trim(), answerBn: answerBnDraft.trim() }
          : faq,
      ),
    );
    if (saved) setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        {headingEditing ? (
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            <Input value={headingDraft} onChange={(event) => setHeadingDraft(event.target.value)} aria-label="FAQ section heading" />
            <Input value={headingBnDraft} onChange={(event) => setHeadingBnDraft(event.target.value)} aria-label="Bangla FAQ section heading" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }} />
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium">{config.faqsSection.heading}</p>
            {config.faqsSection.headingBn && <p className="text-sm" lang="bn">{config.faqsSection.headingBn}</p>}
          </div>
        )}
        {headingEditing ? (
          <Button size="sm" onClick={saveHeading} disabled={saving}>
            Save
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setHeadingDraft(config.faqsSection.heading);
              setHeadingBnDraft(config.faqsSection.headingBn ?? "");
              setHeadingEditing(true);
            }}
          >
            Edit heading
          </Button>
        )}
      </div>

      {config.faqsSection.faqs.map((faq) => (
        <div key={faq.id} className="space-y-2 border-b pb-3">
          {editingId === faq.id ? (
            <>
              <Input
                value={questionDraft}
                onChange={(event) => setQuestionDraft(event.target.value)}
                aria-label="FAQ question"
              />
              <Input value={questionBnDraft} onChange={(event) => setQuestionBnDraft(event.target.value)} aria-label="Bangla FAQ question" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }} />
              <Textarea
                value={answerDraft}
                onChange={(event) => setAnswerDraft(event.target.value)}
                aria-label="FAQ answer"
              />
              <Textarea value={answerBnDraft} onChange={(event) => setAnswerBnDraft(event.target.value)} aria-label="Bangla FAQ answer" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }} />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveEdit} disabled={saving}>
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{faq.question}</p>
                {faq.questionBn && <p className="text-sm" lang="bn">{faq.questionBn}</p>}
                <p className="mt-1 text-xs text-muted-foreground">{faq.answer}</p>
                {faq.answerBn && <p className="mt-1 text-xs text-muted-foreground" lang="bn">{faq.answerBn}</p>}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditingId(faq.id);
                  setQuestionDraft(faq.question);
                  setQuestionBnDraft(faq.questionBn ?? "");
                  setAnswerDraft(faq.answer);
                  setAnswerBnDraft(faq.answerBn ?? "");
                }}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Delete FAQ"
                disabled={saving}
                onClick={() => void saveFAQs(config.faqsSection.faqs.filter((item) => item.id !== faq.id))}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>
      ))}

      <div className="space-y-2 border-t pt-3">
        <Label className="text-xs">Add a question</Label>
        <Input
          value={newQuestion}
          onChange={(event) => setNewQuestion(event.target.value)}
          placeholder="Question"
        />
        <Input value={newQuestionBn} onChange={(event) => setNewQuestionBn(event.target.value)} placeholder="প্রশ্ন" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }} />
        <Textarea
          value={newAnswer}
          onChange={(event) => setNewAnswer(event.target.value)}
          placeholder="Answer"
        />
        <Textarea value={newAnswerBn} onChange={(event) => setNewAnswerBn(event.target.value)} placeholder="উত্তর" lang="bn" style={{ fontFamily: "'Noto Sans Bengali', Arial, sans-serif" }} />
        <Button
          size="sm"
          onClick={addFAQ}
          disabled={saving || !newQuestion.trim() || !newAnswer.trim()}
        >
          Add FAQ
        </Button>
      </div>
    </div>
  );
}

function AdminPasswordTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("The new passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      await authService.changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Administrator password changed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={changePassword}>
      <div className="space-y-1.5">
        <Label htmlFor="admin-current-password">Current password</Label>
        <Input
          id="admin-current-password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="admin-new-password">New password</Label>
        <Input
          id="admin-new-password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="admin-confirm-password">Confirm new password</Label>
        <Input
          id="admin-confirm-password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />
      </div>
      <Button type="submit" disabled={saving || !currentPassword || !newPassword || !confirmPassword}>
        {saving ? "Changing password..." : "Change password"}
      </Button>
    </form>
  );
}

// ──── Main Panel ──────────────────────────────────────────────────────────────
export default function AdminFrontPagePanel(props: Props) {
  const [open, setOpen] = useState(false);
  const canManageHero = props.canManageHero !== false;
  const [activeTab, setActiveTab] = useState(canManageHero ? "hero" : "emergency");
  const heroFlushRef = useRef<(() => Promise<void>) | null>(null);
  const registerHeroFlush = useCallback((flush: (() => Promise<void>) | null) => {
    heroFlushRef.current = flush;
  }, []);

  const changeTab = async (nextTab: string) => {
    if (nextTab === activeTab) return;
    try {
      await heroFlushRef.current?.();
      setActiveTab(nextTab);
    } catch {
      toast.error("Hero changes could not be saved. Retry or keep editing before leaving.");
    }
  };

  const changeOpen = async (nextOpen: boolean) => {
    if (!nextOpen) {
      try {
        await heroFlushRef.current?.();
      } catch {
        toast.error("Hero changes could not be saved. The editor remains open.");
        return;
      }
    }
    setOpen(nextOpen);
  };

  return (
    <>
      {/* FAB */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 left-4 z-50 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2 font-semibold text-sm transition-all active:scale-95 md:bottom-6"
        data-ocid="admin_panel.open_modal_button"
        aria-label="Edit Front Page"
      >
        <Settings className="w-4 h-4" />
        <span className="hidden sm:inline">Edit Front Page</span>
      </button>

      <Sheet open={open} onOpenChange={(nextOpen) => void changeOpen(nextOpen)}>
        <SheetContent
          side="left"
          className="w-full sm:w-[420px] overflow-y-auto"
          data-ocid="admin_panel.sheet"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="flex items-center gap-2">
              <Pencil className="w-4 h-4 text-amber-600" />
              Edit Front Page
            </SheetTitle>
          </SheetHeader>
          <output className="mb-3 block min-h-5 text-xs text-muted-foreground" aria-live="polite">
            {props.saveStatus === "pending" || props.saveStatus === "saving"
              ? "Saving changes..."
              : props.saveStatus === "saved"
                ? "All changes saved"
                : props.saveStatus === "error"
                  ? "Changes were not saved. Edit again to retry."
                  : ""}
          </output>

          <Tabs value={activeTab} onValueChange={(value) => void changeTab(value)} className="space-y-4">
            <TabsList className="grid grid-cols-2 w-full">
              {canManageHero && (
                <TabsTrigger value="hero" data-ocid="admin_panel.hero.tab">
                  Hero
                </TabsTrigger>
              )}
              <TabsTrigger
                value="emergency"
                data-ocid="admin_panel.emergency.tab"
              >
                Emergency
              </TabsTrigger>
            </TabsList>
            <TabsList className="grid grid-cols-4 w-full mt-1">
              <TabsTrigger
                value="testimonials"
                data-ocid="admin_panel.testimonials.tab"
              >
                Testimonials
              </TabsTrigger>
              <TabsTrigger value="gallery" data-ocid="admin_panel.gallery.tab">
                Gallery
              </TabsTrigger>
              <TabsTrigger value="faqs" data-ocid="admin_panel.faqs.tab">
                FAQs
              </TabsTrigger>
              {props.allowPasswordChange !== false && (
                <TabsTrigger
                  value="security"
                  data-ocid="admin_panel.security.tab"
                >
                  Security
                </TabsTrigger>
              )}
            </TabsList>

            {canManageHero && (
              <TabsContent value="hero" forceMount>
                <HeroTab config={props.config} registerHeroFlush={registerHeroFlush} />
              </TabsContent>
            )}
            <TabsContent value="emergency">
              <EmergencyTab
                config={props.config}
                updateEmergencyContacts={props.updateEmergencyContacts}
                resetSection={props.resetSection}
              />
            </TabsContent>
            <TabsContent value="testimonials">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                  <Megaphone className="w-4 h-4 shrink-0" />
                  <span>
                    Manage testimonials directly on the page — use the Add /
                    Edit / Delete controls in the Testimonials section below.
                  </span>
                </div>
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => {
                    setOpen(false);
                    setTimeout(() => {
                      document
                        .getElementById("testimonials")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }, 300);
                  }}
                  data-ocid="admin_panel.testimonials.goto_button"
                >
                  Go to Testimonials Section
                </Button>
              </div>
            </TabsContent>
            <TabsContent value="gallery">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => {
                  setOpen(false);
                  setTimeout(() => {
                    document
                      .getElementById("gallery")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }, 300);
                }}
                data-ocid="admin_panel.gallery.goto_button"
              >
                Go to Gallery Section
              </Button>
            </TabsContent>
            <TabsContent value="faqs">
              <FAQsTab config={props.config} updateFAQs={props.updateFAQs} />
            </TabsContent>
            {props.allowPasswordChange !== false && (
              <TabsContent value="security">
                <AdminPasswordTab />
              </TabsContent>
            )}
          </Tabs>
        </SheetContent>
      </Sheet>
    </>
  );
}
