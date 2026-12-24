import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useEmailAuth } from "@/hooks/useEmailAuth";
import {
  doctorProfileService,
  type DoctorProfile,
  type DoctorProfileLinkHistoryEntry,
} from "@/services/doctorProfiles";

const emptyProfile: Partial<DoctorProfile> = {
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
  display_order: 0,
};

export default function DoctorProfileManagementPage() {
  const { currentDoctor } = useEmailAuth();
  const { admin } = useAdminAuth();
  const accountRole = (currentDoctor?.role ?? admin?.role) as string | undefined;
  const canManageLinks = accountRole === "admin" || accountRole === "super_admin";
  const [profiles, setProfiles] = useState<DoctorProfile[]>([]);
  const [linkRequests, setLinkRequests] = useState<DoctorProfileLinkHistoryEntry[]>([]);
  const [linkHistory, setLinkHistory] = useState<DoctorProfileLinkHistoryEntry[]>([]);
  const [draft, setDraft] = useState<Partial<DoctorProfile>>(emptyProfile);
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const result = await doctorProfileService.adminList();
      setProfiles(result.doctors);
      setLinkRequests(result.linkRequests);
      setLinkHistory(result.linkHistory);
    }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not load doctor profiles."); }
  };
  useEffect(() => { void load(); }, []);

  const save = async () => {
    if (!draft.name?.trim()) { toast.error("Doctor name is required."); return; }
    setSaving(true);
    try {
      await doctorProfileService.save(draft);
      toast.success("Doctor profile saved.");
      setDraft(emptyProfile);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save doctor profile.");
    } finally { setSaving(false); }
  };

  const uploadPhoto = async (file: File) => {
    setPhotoUploading(true);
    try {
      const result = await doctorProfileService.uploadPhoto(file);
      setDraft((current) => ({ ...current, photograph_url: result.url }));
      toast.success("Photograph uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Photograph upload failed.");
    } finally {
      setPhotoUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <header><p className="text-sm text-primary">Administration</p><h1 className="text-2xl font-bold">Doctor Profile Management</h1></header>
      <Card>
        <CardHeader><CardTitle>Add or edit doctor profile</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div><Label>Full name</Label><Input value={draft.name || ""} onChange={(e) => setDraft({...draft,name:e.target.value})} /></div>
          <div><Label>Full name (Bangla)</Label><Input lang="bn" value={draft.name_bn || ""} onChange={(e) => setDraft({...draft,name_bn:e.target.value})} /></div>
          <div><Label>URL slug</Label><Input value={draft.slug || ""} onChange={(e) => setDraft({...draft,slug:e.target.value})} placeholder="dr-name" /></div>
          <div><Label>Designation</Label><Input value={draft.designation || ""} onChange={(e) => setDraft({...draft,designation:e.target.value})} /></div>
          <div><Label>Designation (Bangla)</Label><Input lang="bn" value={draft.designation_bn || ""} onChange={(e) => setDraft({...draft,designation_bn:e.target.value})} /></div>
          <div><Label>Specialty</Label><Input value={draft.specialty || ""} onChange={(e) => setDraft({...draft,specialty:e.target.value})} /></div>
          <div><Label>Specialty (Bangla)</Label><Input lang="bn" value={draft.specialty_bn || ""} onChange={(e) => setDraft({...draft,specialty_bn:e.target.value})} /></div>
          <div><Label>Qualifications</Label><Input value={draft.short_qualifications || ""} onChange={(e) => setDraft({...draft,short_qualifications:e.target.value})} /></div>
          <div><Label>Workplace</Label><Input value={draft.workplace || ""} onChange={(e) => setDraft({...draft,workplace:e.target.value})} /></div>
          <div><Label>Years of experience</Label><Input type="number" min={0} value={draft.years_experience || 0} onChange={(e) => setDraft({...draft,years_experience:Number(e.target.value)})} /></div>
          <div><Label>Public contact</Label><Input value={draft.public_contact || ""} onChange={(e) => setDraft({...draft,public_contact:e.target.value})} /></div>
          {canManageLinks && <div><Label>Private login account email</Label><Input type="email" value={draft.account_email || ""} onChange={(e) => setDraft({...draft,account_email:e.target.value})} placeholder="doctor@example.com" /></div>}
          {draft.doctor_id && <div><Label>Permanent doctor ID</Label><Input value={String(draft.doctor_id)} readOnly /></div>}
          <div><Label>Profile level</Label><select className="h-10 w-full rounded-md border px-3" value={draft.presentation_level} onChange={(e) => setDraft({...draft,presentation_level:e.target.value as DoctorProfile["presentation_level"]})}><option value="basic">Basic</option><option value="complete">Complete</option><option value="featured">Featured</option></select></div>
          <div><Label>Display order</Label><Input type="number" value={draft.display_order || 0} onChange={(e) => setDraft({...draft,display_order:Number(e.target.value)})} /></div>
          <div className="sm:col-span-2">
            <Label>Photograph</Label>
            <div className="mt-2 flex items-center gap-3">
              {draft.photograph_url && <img src={draft.photograph_url} alt="" className="h-16 w-16 rounded-xl object-cover" />}
              <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadPhoto(file); event.target.value = ""; }} />
              <Button type="button" variant="outline" disabled={photoUploading} onClick={() => photoInputRef.current?.click()}>{photoUploading ? "Uploading…" : "Upload photograph"}</Button>
              {draft.photograph_url && <Button type="button" variant="ghost" onClick={() => setDraft({...draft,photograph_url:""})}>Remove</Button>}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(draft.homepage_visible)} onChange={(e) => setDraft({...draft,homepage_visible:e.target.checked})} />Show on homepage</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(draft.is_featured)} onChange={(e) => setDraft({...draft,is_featured:e.target.checked})} />Featured</label>
          <div className="sm:col-span-2"><Label>Short introduction</Label><textarea className="min-h-24 w-full rounded-md border p-3" value={draft.short_bio || ""} onChange={(e) => setDraft({...draft,short_bio:e.target.value})} /></div>
          <div className="sm:col-span-2"><Label>Full biography</Label><textarea className="min-h-32 w-full rounded-md border p-3" value={draft.full_bio || ""} onChange={(e) => setDraft({...draft,full_bio:e.target.value})} /></div>
          {draft.id && (
            <div className="sm:col-span-2 grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
              <p className="sm:col-span-2 font-semibold">Primary chamber</p>
              <div><Label>Chamber name</Label><Input value={draft.chamber_name || ""} onChange={(e) => setDraft({...draft,chamber_name:e.target.value})} /></div>
              <div><Label>Chamber address</Label><Input value={draft.chamber_address || ""} onChange={(e) => setDraft({...draft,chamber_address:e.target.value})} /></div>
              <div><Label>Bangla address</Label><Input lang="bn" value={draft.chamber_address_bn || ""} onChange={(e) => setDraft({...draft,chamber_address_bn:e.target.value})} /></div>
              <div><Label>Appointment instructions</Label><Input value={draft.appointment_instructions || ""} onChange={(e) => setDraft({...draft,appointment_instructions:e.target.value})} /></div>
              <div className="sm:col-span-2 flex justify-end">
                <Button type="button" variant="outline" onClick={() => void doctorProfileService.saveChamber({
                  doctor_profile_id: draft.id,
                  name_en: draft.chamber_name,
                  address_en: draft.chamber_address,
                  address_bn: draft.chamber_address_bn,
                  phone: draft.public_contact,
                  is_active: true,
                }).then(() => toast.success("Chamber saved")).catch((error) => toast.error(error instanceof Error ? error.message : "Could not save chamber"))}>Save chamber</Button>
              </div>
            </div>
          )}
          <div className="sm:col-span-2 flex justify-end"><Button disabled={saving} onClick={() => void save()}>{saving ? "Saving…" : "Save Draft"}</Button></div>
        </CardContent>
      </Card>
      {canManageLinks && <Card>
        <CardHeader><CardTitle>Doctor account link requests</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {linkRequests.length === 0 && <p className="text-sm text-muted-foreground">No pending link requests.</p>}
          {linkRequests.map((request) => {
            const profile = profiles.find((item) => item.id === request.doctor_profile_id);
            const conflict = profiles.some((item) =>
              item.id !== request.doctor_profile_id &&
              item.user_id === request.requested_by_user_id
            );
            return (
              <div key={request.id} className="rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{request.profile_name || profile?.name}</p>
                    <p className="text-sm text-muted-foreground">{request.requester_name} · {request.requested_email}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Requested {new Date(request.requested_at).toLocaleString()}</p>
                    {conflict && <p className="mt-2 text-sm font-medium text-destructive">Conflict: this account is already linked to another profile.</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={conflict}
                      onClick={() => void doctorProfileService.linkAction("approve", { requestId: request.id })
                        .then(load)
                        .catch((error) => toast.error(error instanceof Error ? error.message : "Could not approve link"))}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const note = window.prompt("Optional rejection reason") ?? "";
                        void doctorProfileService.linkAction("reject", { requestId: request.id, note })
                          .then(load)
                          .catch((error) => toast.error(error instanceof Error ? error.message : "Could not reject link"));
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>}
      <Card>
        <CardHeader><CardTitle>Existing profiles</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {profiles.map((profile) =>
            <div key={profile.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
              <div>
                <p className="font-semibold">{profile.name}</p>
                <p className="text-xs text-muted-foreground">{profile.specialty} · {profile.status} · {profile.presentation_level}</p>
                {canManageLinks && <p className="mt-1 text-xs">
                  <span className="font-medium">Link:</span>{" "}
                  {profile.link_status === "linked"
                    ? `${profile.linked_account_name || "Approved account"} · ${profile.linked_email || "Email hidden"}`
                    : "Unlinked"}
                </p>}
                {canManageLinks && profile.link_status === "linked" && profile.linked_account_active !== 1 && profile.linked_account_active !== true && (
                  <p className="text-xs font-medium text-destructive">Warning: linked account is inactive.</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setDraft(profile)}>Edit</Button>
                {canManageLinks && profile.link_status === "linked" && (
                  <Button size="sm" variant="outline" onClick={() => {
                    if (window.confirm("Unlink this internal account? Historical appointments and clinical records will remain unchanged.")) {
                      const note = window.prompt("Optional unlink reason") ?? "";
                      void doctorProfileService.linkAction("unlink", { doctorProfileId: Number(profile.id), note })
                        .then(load)
                        .catch((error) => toast.error(error instanceof Error ? error.message : "Could not unlink profile"));
                    }
                  }}>Unlink</Button>
                )}
                {profile.status !== "published"
                  ? <Button size="sm" onClick={() => void doctorProfileService.status(Number(profile.id),"publish").then(load).catch((e)=>toast.error(e instanceof Error?e.message:"Publish failed"))}>Publish</Button>
                  : <Button size="sm" variant="outline" onClick={() => void doctorProfileService.status(Number(profile.id),"unpublish").then(load).catch((e)=>toast.error(e instanceof Error?e.message:"Unpublish failed"))}>Unpublish</Button>}
                {profile.status === "archived"
                  ? <Button size="sm" variant="outline" onClick={() => void doctorProfileService.status(Number(profile.id),"restore").then(load).catch((e)=>toast.error(e instanceof Error?e.message:"Restore failed"))}>Restore</Button>
                  : <Button size="sm" variant="outline" onClick={() => void doctorProfileService.status(Number(profile.id),"archive").then(load).catch((e)=>toast.error(e instanceof Error?e.message:"Archive failed"))}>Archive</Button>}
                <Button size="sm" variant="outline" onClick={() => void doctorProfileService.status(Number(profile.id),"trash").then(load).catch((e)=>toast.error(e instanceof Error?e.message:"Trash failed"))}>Trash</Button>
                <Button size="sm" variant="destructive" onClick={() => {
                  if (window.confirm("Permanently delete this doctor profile?")) {
                    void doctorProfileService.permanentDelete(Number(profile.id)).then(load).catch((e)=>toast.error(e instanceof Error?e.message:"Permanent delete failed"));
                  }
                }}>Delete permanently</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      {canManageLinks && <Card>
        <CardHeader><CardTitle>Link history and audit</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {linkHistory.length === 0 && <p className="text-sm text-muted-foreground">No link history yet.</p>}
          {linkHistory.map((entry) => (
            <div key={entry.id} className="rounded-lg border p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <p><span className="font-semibold">{entry.profile_name}</span> · {entry.requester_name} · {entry.requested_email}</p>
                <span className="font-medium capitalize">{entry.status}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Requested {new Date(entry.requested_at).toLocaleString()}
                {entry.decided_at ? ` · Decision ${new Date(entry.decided_at).toLocaleString()} by ${entry.decider_name || "Administrator"}` : ""}
                {entry.decision_note ? ` · ${entry.decision_note}` : ""}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>}
    </div>
  );
}
