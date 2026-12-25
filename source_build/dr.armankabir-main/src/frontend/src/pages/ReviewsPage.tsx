import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/i18n/LanguageProvider";
import PublicNavbar from "@/components/public-navigation/PublicNavbar";
import { testimonialService } from "@/services/testimonials";
import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ReviewsPage() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const [rating, setRating] = useState(5);
  const [displayName, setDisplayName] = useState("");
  const [displayNameBn, setDisplayNameBn] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [text, setText] = useState("");
  const [textBn, setTextBn] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!anonymous && displayName.trim() === "") {
      toast.error(bn ? "নাম বা বেনামী অপশন দিন।" : "Enter a display name or choose anonymous.");
      return;
    }
    if (text.trim().length < 10) {
      toast.error(bn ? "কমপক্ষে ১০ অক্ষরের অভিজ্ঞতা লিখুন।" : "Please enter at least 10 characters.");
      return;
    }
    if (!consent) {
      toast.error(bn ? "প্রকাশনার সম্মতি দিন।" : "Explicit publication consent is required.");
      return;
    }
    setSaving(true);
    try {
      await testimonialService.publicSubmit({
        display_name: displayName,
        display_name_bn: displayNameBn,
        is_anonymous: anonymous,
        testimonial_text: text,
        testimonial_text_bn: textBn,
        rating,
        consent,
        website,
      });
      setSubmitted(true);
      toast.success(bn ? "আপনার রিভিউ পাঠানো হয়েছে।" : "Your review was submitted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit the review.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-blue-50/30">
      <PublicNavbar
        onStaffLogin={() => { window.location.href = "/login"; }}
        onAdminLogin={() => { window.location.href = "/login?portal=admin"; }}
        onEmergency={() => { window.location.href = "/"; }}
      />
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              {bn ? "আপনার অভিজ্ঞতা শেয়ার করুন" : "Share Your Experience"}
            </h1>
            <p className="mt-3 text-muted-foreground">
              {bn
                ? "ডাক্তারি যত্ন বা সেবার অভিজ্ঞতা সম্পর্কে লিখুন।"
                : "Tell us about your experience with our care and services."}
            </p>
          </div>
          {submitted ? (
            <Card>
              <CardContent className="p-8 text-center">
                <h2 className="text-xl font-semibold">
                  {bn ? "ধন্যবাদ!" : "Thank you!"}
                </h2>
                <p className="mt-2 text-muted-foreground">
                  {bn
                    ? "আপনার রিভিউ পর্যালোচনার জন্য পাঠানো হয়েছে এবং প্রশাসকের অনুমোদন ও প্রকাশের পরে দেখা যাবে।"
                    : "Your review has been sent for administrator review. It will appear publicly only after approval and publication."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-blue-100 shadow-sm">
              <CardContent className="p-5 sm:p-8">
                <form onSubmit={submit} className="space-y-5" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="review-name">{bn ? "প্রদর্শনের নাম" : "Display name"}</Label>
                      <Input id="review-name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} disabled={anonymous} maxLength={255} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="review-name-bn">{bn ? "বাংলা নাম (ঐচ্ছিক)" : "Bangla name (optional)"}</Label>
                      <Input id="review-name-bn" value={displayNameBn} onChange={(e) => setDisplayNameBn(e.target.value)} disabled={anonymous} lang="bn" maxLength={255} />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={anonymous} onCheckedChange={(value) => setAnonymous(value === true)} />
                    {bn ? "নাম প্রকাশ না করে বেনামীভাবে প্রদর্শন করুন" : "Display anonymously"}
                  </label>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">{bn ? "রেটিং" : "Rating"}</legend>
                    <div className="flex gap-1" role="radiogroup" aria-label={bn ? "১ থেকে ৫ রেটিং" : "Rating from 1 to 5"}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={rating === value}
                          aria-label={`${value} ${bn ? "স্টার" : "stars"}`}
                          onClick={() => setRating(value)}
                          className="p-1"
                        >
                          <Star className={`h-7 w-7 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="space-y-2">
                    <Label htmlFor="review-text">{bn ? "আপনার অভিজ্ঞতা (ইংরেজি)" : "Your review (English)"}</Label>
                    <Textarea id="review-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} rows={5} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="review-text-bn">{bn ? "আপনার অভিজ্ঞতা (বাংলা, ঐচ্ছিক)" : "Your review (Bangla, optional)"}</Label>
                    <Textarea id="review-text-bn" value={textBn} onChange={(e) => setTextBn(e.target.value)} maxLength={5000} rows={4} lang="bn" />
                  </div>
                  <div aria-hidden="true" className="hidden">
                    <Label htmlFor="review-website">Website</Label>
                    <Input id="review-website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" />
                  </div>
                  <label className="flex items-start gap-2 text-sm">
                    <Checkbox checked={consent} onCheckedChange={(value) => setConsent(value === true)} />
                    <span>{bn
                      ? "আমি সম্মতি দিচ্ছি যে প্রশাসকের অনুমোদন ও প্রকাশের পরে এই রিভিউ প্রকাশ্যে প্রদর্শিত হতে পারে।"
                      : "I consent to this review being published publicly only after administrator approval."}</span>
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {bn
                      ? "জমা দেওয়া প্রকাশের নিশ্চয়তা দেয় না। সকল রিভিউ প্রশাসক পর্যালোচনা করেন। ব্যক্তিগত যোগাযোগের তথ্য প্রকাশ করা হবে না।"
                      : "Submission does not guarantee publication. Every review is reviewed by an administrator. Personal contact details are not displayed publicly."}
                  </p>
                  <Button type="submit" className="w-full" disabled={saving}>
                    {saving ? (bn ? "পাঠানো হচ্ছে..." : "Submitting...") : (bn ? "রিভিউ জমা দিন" : "Submit Review")}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}
