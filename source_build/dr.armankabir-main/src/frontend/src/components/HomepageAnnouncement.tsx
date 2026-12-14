import { useLanguage } from "@/i18n/LanguageProvider";
import { announcementService, type HomepageAnnouncementRecord } from "@/services/announcements";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const PREFIX = "armankabir.announcement.";

export function announcementRevision(record: HomepageAnnouncementRecord): number {
  return Math.max(1, Number(record.revision ?? 1) || 1);
}

export function localKey(record: HomepageAnnouncementRecord, suffix: "dismissed" | "session") {
  return `${PREFIX}${record.id}.v${announcementRevision(record)}.${suffix}`;
}

function readStorage(storageType: "local" | "session", key: string): string | null {
  try {
    return storageType === "local" ? localStorage.getItem(key) : sessionStorage.getItem(key);
  } catch (error) {
    console.error(`Could not read ${storageType}Storage announcement preference.`, error);
    return null;
  }
}

function writeStorage(storageType: "local" | "session", key: string, value: string): void {
  try {
    if (storageType === "local") localStorage.setItem(key, value);
    else sessionStorage.setItem(key, value);
  } catch (error) {
    console.error(`Could not save ${storageType}Storage announcement preference.`, error);
  }
}

function parseUtcTimestamp(value: string): number {
  const iso = value.trim().replace(" ", "T");
  const withZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : `${iso}Z`;
  return new Date(withZone).getTime();
}

function shouldShow(record: HomepageAnnouncementRecord): boolean {
  if (record.dismissal_mode === "every_visit") return true;
  try {
    if (record.dismissal_mode === "session") {
      return !readStorage("session", localKey(record, "session"));
    }
    const dismissed = readStorage("local", localKey(record, "dismissed"));
    if (!dismissed) return true;
    if (record.dismissal_mode === "until_dismissed") {
      return false;
    }
    if (record.dismissal_mode === "until_expiration") {
      if (dismissed === "permanent") return false;
      const dismissalExpiry = Number(dismissed);
      return !Number.isFinite(dismissalExpiry) || Date.now() >= dismissalExpiry;
    }
    if (record.dismissal_mode === "after_duration") {
      const dismissedAt = Number(dismissed);
      if (!Number.isFinite(dismissedAt)) return true;
      const elapsed = Date.now() - dismissedAt;
      return elapsed >= Number(record.dismissal_duration || 24) * 60 * 60 * 1000;
    }
  } catch (error) {
    console.error("Could not read announcement dismissal preference.", error);
  }
  return true;
}

export default function HomepageAnnouncement() {
  const { language } = useLanguage();
  const [announcements, setAnnouncements] = useState<HomepageAnnouncementRecord[]>([]);
  const [popupIndex, setPopupIndex] = useState(0);
  const [hiddenIds, setHiddenIds] = useState<number[]>([]);
  const popupRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    announcementService.listPublic()
      .then(({ announcements: records }) => {
        if (active) setAnnouncements(records.filter(shouldShow));
      })
      .catch((error: unknown) => {
        if (active) {
          console.error("Could not load homepage announcements.", error);
          setAnnouncements([]);
        }
      });
    return () => { active = false; };
  }, []);

  const bars = useMemo(() => announcements.filter((record) =>
    record.display_style === "bar" || record.display_style === "both"
  ), [announcements]);
  const popups = useMemo(() => announcements.filter((record) =>
    record.display_style === "popup" || record.display_style === "both"
  ), [announcements]);
  const popup = popups.find((record) => !hiddenIds.includes(record.id) && popups.indexOf(record) >= popupIndex)
    ?? popups.find((record) => !hiddenIds.includes(record.id));

  const dismiss = (record: HomepageAnnouncementRecord) => {
    if (record.dismissal_mode === "session") {
      writeStorage("session", localKey(record, "session"), "1");
    } else if (record.dismissal_mode === "until_expiration") {
      const expiry = record.expires_at ? parseUtcTimestamp(record.expires_at) : Number.NaN;
      writeStorage("local", localKey(record, "dismissed"), Number.isFinite(expiry) ? String(expiry) : "permanent");
    } else if (record.dismissal_mode === "until_dismissed" || record.dismissal_mode === "after_duration") {
      writeStorage("local", localKey(record, "dismissed"), String(Date.now()));
    }
    setHiddenIds((ids) => ids.includes(record.id) ? ids : [...ids, record.id]);
    setPopupIndex((index) => index + 1);
  };

  useEffect(() => {
    if (!popup) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss(popup);
        return;
      }
      if (event.key !== "Tab" || !popupRef.current) return;
      const focusable = Array.from(
        popupRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute("disabled"));
      if (focusable.length === 0) {
        event.preventDefault();
        popupRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [popup?.id]);

  const title = (record: HomepageAnnouncementRecord) =>
    language === "bn" ? (record.title_bn?.trim() || record.title_en) : (record.title_en?.trim() || record.title_bn);
  const message = (record: HomepageAnnouncementRecord) =>
    language === "bn" ? (record.message_bn?.trim() || record.message_en) : (record.message_en?.trim() || record.message_bn);
  const buttonText = (record: HomepageAnnouncementRecord) =>
    language === "bn" ? (record.button_text_bn?.trim() || record.button_text_en) : (record.button_text_en?.trim() || record.button_text_bn);

  return (
    <>
      {bars.filter((record) => !hiddenIds.includes(record.id)).map((record) => (
        <div key={record.id} role="region" aria-label={title(record) || "Announcement"} className="relative z-[60] flex w-full flex-col items-center justify-center gap-2 bg-amber-600 px-10 py-3 text-center text-sm text-white sm:flex-row sm:gap-3">
          <span className="font-medium">{title(record)}</span>
          <span dangerouslySetInnerHTML={{ __html: message(record) || "" }} />
          {record.button_url && (
            <a href={record.button_url} className="shrink-0 font-semibold underline" target={record.button_url.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              {buttonText(record) || "Learn more"}
            </a>
          )}
          <button type="button" className="absolute right-3 rounded p-1 hover:bg-black/10" aria-label="Close announcement" onClick={() => dismiss(record)}>
            <X className="size-4" />
          </button>
        </div>
      ))}
      {popup && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-2 sm:p-4" role="presentation">
          <div
            ref={popupRef}
            role="dialog"
            aria-modal="true"
            aria-label={title(popup) || "Announcement"}
            tabIndex={-1}
            className="relative max-h-[calc(100dvh-1rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 pb-6 shadow-2xl dark:bg-slate-900 sm:max-h-[90vh] sm:p-6"
          >
            <button ref={closeButtonRef} type="button" className="sticky top-0 z-10 ml-auto block rounded-full bg-white/95 p-2 shadow-sm hover:bg-slate-100 dark:bg-slate-900/95 dark:hover:bg-slate-800" aria-label="Close announcement" onClick={() => dismiss(popup)}>
              <X className="size-5" />
            </button>
            {popup.image_path && <img src={popup.image_path} alt="" className="mb-4 max-h-52 w-full max-w-full rounded-lg object-contain" />}
            <h2 className="break-words pr-10 text-xl font-bold">{title(popup)}</h2>
            <div className="mt-3 break-words text-sm leading-6 text-muted-foreground" dangerouslySetInnerHTML={{ __html: message(popup) || "" }} />
            {popup.button_url && (
              <a href={popup.button_url} className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" target={popup.button_url.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                {buttonText(popup) || "Learn more"}
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
