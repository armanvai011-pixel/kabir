import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { learningVideoService, type LearningVideoPlayback, type MedicalRecommendation, type MedicalVideoDetail } from "@/services/learningVideos";
import { Bookmark, CheckCircle2, Play, Video } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export default function RecommendedVideosSection() {
  const [recommendations, setRecommendations] = useState<MedicalRecommendation[]>([]);
  const [detail, setDetail] = useState<MedicalVideoDetail | null>(null);
  const [playback, setPlayback] = useState<LearningVideoPlayback | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(false);

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRecommendations(await learningVideoService.patientRecommendations());
    } catch (loadError) {
      setRecommendations([]);
      setError(loadError instanceof Error ? loadError.message : "Could not load your recommended videos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRecommendations();
  }, [loadRecommendations]);

  const openRecommendation = async (recommendation: MedicalRecommendation) => {
    try {
      setError("");
      const result = await learningVideoService.recommendationDetail(recommendation.id);
      setDetail(result);
      const videoId = Number(result.recommendation.video_id);
      if (videoId > 0) {
        try {
          setPlayback(await learningVideoService.getPlayback(videoId));
        } catch {
          setPlayback(null);
        }
      } else {
        setPlayback(null);
      }
      setOpen(true);
      await loadRecommendations();
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : "Could not open this recommendation.");
    }
  };

  const record = async (event: "read" | "acknowledged" | "bookmarked" | "unbookmarked") => {
    if (!detail) return;
    setActing(true);
    try {
      await learningVideoService.recordActivity(detail.recommendation.id, event);
      await loadRecommendations();
    } catch (activityError) {
      setError(activityError instanceof Error ? activityError.message : "Could not update this recommendation.");
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return <section className="mb-6 rounded-xl border bg-white p-4 text-sm text-muted-foreground">Loading recommended videos...</section>;
  }

  if (error) {
    return (
      <section className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p>{error}</p>
        <Button type="button" variant="outline" className="mt-3" onClick={() => void loadRecommendations()}>Retry</Button>
      </section>
    );
  }

  if (recommendations.length === 0) return null;

  return (
    <section className="mb-6 rounded-xl border bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Video className="h-5 w-5 text-teal-700" />My Recommended Videos</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {recommendations.map((item) => (
          <button key={item.id} type="button" onClick={() => void openRecommendation(item)} className="flex gap-3 rounded-lg border p-3 text-left hover:bg-teal-50">
            {item.thumbnail_url ? <img src={item.thumbnail_url} alt="" className="h-20 w-32 rounded object-cover" /> : <div className="flex h-20 w-32 items-center justify-center rounded bg-slate-100"><Play /></div>}
            <span className="min-w-0">
              <span className="block font-semibold">{item.title}</span>
              <span className="block text-xs text-muted-foreground">{item.doctor_name} · {item.recommended_at?.slice(0, 10)}</span>
              <span className="mt-1 line-clamp-2 block text-sm">{item.personal_message}</span>
              <span className="mt-2 flex gap-2"><Badge variant={item.is_read ? "secondary" : "outline"}>{item.is_read ? "Read" : "Unread"}</Badge>{item.acknowledged ? <Badge>Understood</Badge> : null}</span>
            </span>
          </button>
        ))}
      </div>

      <Dialog open={open} onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setPlayback(null);
      }}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          {detail && (
            <>
              <DialogHeader><DialogTitle>{detail.recommendation.title}</DialogTitle></DialogHeader>
              {playback ? (
                <div className="aspect-video overflow-hidden rounded-lg bg-black">
                  <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(playback.youtube_video_id)}?rel=0`} title={playback.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                </div>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Video playback is not authorized for this account.</div>
              )}
              <p className="text-sm text-muted-foreground">{detail.recommendation.description}</p>
              {detail.advice.map((item, index) => <section key={index}><h3 className="font-semibold">{item.advice_title || "General advice"}</h3><p>{item.advice_content}</p></section>)}
              {detail.instructions.map((item, index) => <section key={index}><h3 className="font-semibold">{item.instruction_title || "Instructions"}</h3><p>{item.instruction_content}</p></section>)}
              {detail.article && <article><h3 className="text-lg font-bold">{detail.article.title}</h3><div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: detail.article.content_html }} /></article>}
              {detail.resources.length > 0 && <div className="grid gap-2 sm:grid-cols-2">{detail.resources.map((resource) => resource.resource_type === "picture" || resource.resource_type === "article_image" ? <img key={resource.id} src={resource.download_url || resource.storage_path} alt={resource.alt_text || ""} className="rounded" /> : <a key={resource.id} href={resource.download_url || resource.storage_path} target="_blank" rel="noreferrer" className="rounded border p-3 text-teal-700 underline">{resource.title || "Open document"}</a>)}</div>}
              {detail.patient_instructions.map((item, index) => <section key={index}><h3 className="font-semibold">{item.instruction_title || "Patient-specific instructions"}</h3><p>{item.instruction_content}</p></section>)}
              <div className="flex gap-2">
                <Button disabled={acting} onClick={() => void record("read")} variant="outline"><CheckCircle2 className="mr-2 h-4 w-4" />Mark as read</Button>
                <Button disabled={acting} onClick={() => void record("acknowledged")}><CheckCircle2 className="mr-2 h-4 w-4" />Mark as understood</Button>
                <Button disabled={acting} onClick={() => void record("bookmarked")} variant="outline"><Bookmark className="mr-2 h-4 w-4" />Bookmark</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
