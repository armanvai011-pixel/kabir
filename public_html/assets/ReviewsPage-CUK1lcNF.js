import { ag as useLanguage, r as reactExports, j as jsxRuntimeExports, O as Card, Q as CardContent, L as Label, I as Input, B as Button, u as ue } from "./index-BZyUNQ5P.js";
import { C as Checkbox } from "./checkbox-DF0FsgT-.js";
import { T as Textarea } from "./textarea-tM8_p1he.js";
import { P as PublicNavbar } from "./PublicNavbar-DrdQzQF5.js";
import { S as Star, t as testimonialService } from "./testimonials-D6XkC584.js";
import "./publicNavigation-DvE1X9pz.js";
import "./index-DchA6thS.js";
function ReviewsPage() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const [rating, setRating] = reactExports.useState(5);
  const [displayName, setDisplayName] = reactExports.useState("");
  const [displayNameBn, setDisplayNameBn] = reactExports.useState("");
  const [anonymous, setAnonymous] = reactExports.useState(false);
  const [text, setText] = reactExports.useState("");
  const [textBn, setTextBn] = reactExports.useState("");
  const [consent, setConsent] = reactExports.useState(false);
  const [website, setWebsite] = reactExports.useState("");
  const [saving, setSaving] = reactExports.useState(false);
  const [submitted, setSubmitted] = reactExports.useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!anonymous && displayName.trim() === "") {
      ue.error(bn ? "নাম বা বেনামী অপশন দিন।" : "Enter a display name or choose anonymous.");
      return;
    }
    if (text.trim().length < 10) {
      ue.error(bn ? "কমপক্ষে ১০ অক্ষরের অভিজ্ঞতা লিখুন।" : "Please enter at least 10 characters.");
      return;
    }
    if (!consent) {
      ue.error(bn ? "প্রকাশনার সম্মতি দিন।" : "Explicit publication consent is required.");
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
        website
      });
      setSubmitted(true);
      ue.success(bn ? "আপনার রিভিউ পাঠানো হয়েছে।" : "Your review was submitted.");
    } catch (error) {
      ue.error(error instanceof Error ? error.message : "Could not submit the review.");
    } finally {
      setSaving(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "min-h-screen bg-blue-50/30", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PublicNavbar,
      {
        onStaffLogin: () => {
          window.location.href = "/login";
        },
        onAdminLogin: () => {
          window.location.href = "/login?portal=admin";
        },
        onEmergency: () => {
          window.location.href = "/";
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "px-4 sm:px-6 py-12 sm:py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-3xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-8 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl sm:text-4xl font-bold", children: bn ? "আপনার অভিজ্ঞতা শেয়ার করুন" : "Share Your Experience" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-muted-foreground", children: bn ? "ডাক্তারি যত্ন বা সেবার অভিজ্ঞতা সম্পর্কে লিখুন।" : "Tell us about your experience with our care and services." })
      ] }),
      submitted ? /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-8 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl font-semibold", children: bn ? "ধন্যবাদ!" : "Thank you!" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-muted-foreground", children: bn ? "আপনার রিভিউ পর্যালোচনার জন্য পাঠানো হয়েছে এবং প্রশাসকের অনুমোদন ও প্রকাশের পরে দেখা যাবে।" : "Your review has been sent for administrator review. It will appear publicly only after approval and publication." })
      ] }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-blue-100 shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-5 sm:p-8", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: submit, className: "space-y-5", noValidate: true, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "review-name", children: bn ? "প্রদর্শনের নাম" : "Display name" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "review-name", value: displayName, onChange: (e) => setDisplayName(e.target.value), disabled: anonymous, maxLength: 255 })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "review-name-bn", children: bn ? "বাংলা নাম (ঐচ্ছিক)" : "Bangla name (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "review-name-bn", value: displayNameBn, onChange: (e) => setDisplayNameBn(e.target.value), disabled: anonymous, lang: "bn", maxLength: 255 })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Checkbox, { checked: anonymous, onCheckedChange: (value) => setAnonymous(value === true) }),
          bn ? "নাম প্রকাশ না করে বেনামীভাবে প্রদর্শন করুন" : "Display anonymously"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: "mb-2 text-sm font-medium", children: bn ? "রেটিং" : "Rating" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1", role: "radiogroup", "aria-label": bn ? "১ থেকে ৫ রেটিং" : "Rating from 1 to 5", children: [1, 2, 3, 4, 5].map((value) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": rating === value,
              "aria-label": `${value} ${bn ? "স্টার" : "stars"}`,
              onClick: () => setRating(value),
              className: "p-1",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: `h-7 w-7 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}` })
            },
            value
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "review-text", children: bn ? "আপনার অভিজ্ঞতা (ইংরেজি)" : "Your review (English)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "review-text", value: text, onChange: (e) => setText(e.target.value), maxLength: 5e3, rows: 5, required: true })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "review-text-bn", children: bn ? "আপনার অভিজ্ঞতা (বাংলা, ঐচ্ছিক)" : "Your review (Bangla, optional)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "review-text-bn", value: textBn, onChange: (e) => setTextBn(e.target.value), maxLength: 5e3, rows: 4, lang: "bn" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "aria-hidden": "true", className: "hidden", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "review-website", children: "Website" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "review-website", value: website, onChange: (e) => setWebsite(e.target.value), tabIndex: -1, autoComplete: "off" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-start gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Checkbox, { checked: consent, onCheckedChange: (value) => setConsent(value === true) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: bn ? "আমি সম্মতি দিচ্ছি যে প্রশাসকের অনুমোদন ও প্রকাশের পরে এই রিভিউ প্রকাশ্যে প্রদর্শিত হতে পারে।" : "I consent to this review being published publicly only after administrator approval." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: bn ? "জমা দেওয়া প্রকাশের নিশ্চয়তা দেয় না। সকল রিভিউ প্রশাসক পর্যালোচনা করেন। ব্যক্তিগত যোগাযোগের তথ্য প্রকাশ করা হবে না।" : "Submission does not guarantee publication. Every review is reviewed by an administrator. Personal contact details are not displayed publicly." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "submit", className: "w-full", disabled: saving, children: saving ? bn ? "পাঠানো হচ্ছে..." : "Submitting..." : bn ? "রিভিউ জমা দিন" : "Submit Review" })
      ] }) }) })
    ] }) })
  ] });
}
export {
  ReviewsPage as default
};
