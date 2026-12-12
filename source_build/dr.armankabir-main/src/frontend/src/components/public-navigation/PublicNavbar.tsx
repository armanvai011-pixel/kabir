import { useState } from "react";
import { AlertTriangle, Menu, ShieldCheck, Stethoscope, X, CalendarDays } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePublicNavigation } from "@/hooks/usePublicNavigation";
import type { PublicNavigationItem } from "@/types/publicNavigation";

interface Props {
  onStaffLogin: () => void;
  onAdminLogin: () => void;
  onEmergency: () => void;
}

function navigatePublicItem(item: PublicNavigationItem) {
  if (item.destination_type === "external") {
    window.open(item.destination_value, "_blank", "noopener,noreferrer");
    return;
  }
  if (item.destination_type === "internal") {
    window.location.assign(item.destination_value);
    return;
  }
  const id = item.destination_value;
  const target = document.getElementById(id);
  if (!target) return;
  window.history.pushState(null, "", `#${id}`);
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function PublicNavbar({ onStaffLogin, onAdminLogin, onEmergency }: Props) {
  const { language } = useLanguage();
  const { items, settings, loading } = usePublicNavigation();
  const [open, setOpen] = useState(false);
  const desktopItems = items.filter((item) => item.is_active && Boolean(Number(item.show_desktop)));
  const mobileItems = items.filter((item) => item.is_active && Boolean(Number(item.show_mobile)));
  const label = (item: PublicNavigationItem) => language === "bn" ? item.label_bn : item.label_en;

  const goTo = (item: PublicNavigationItem) => {
    setOpen(false);
    navigatePublicItem(item);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <button type="button" onClick={() => navigatePublicItem({ menu_key:"home",label_en:"Home",label_bn:"হোম",destination_type:"section",destination_value:"top",display_order:1,is_active:1,show_desktop:1,show_mobile:1 })} className="flex min-w-0 items-center gap-2 text-left" aria-label="Return to homepage">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary"><Stethoscope className="h-5 w-5 text-primary-foreground" /></div>
          <span className="hidden truncate font-display text-sm font-bold text-foreground sm:block">Dr. Arman Kabir&apos;s Care</span>
        </button>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Public navigation">
          {loading ? <span className="text-xs text-muted-foreground">Loading…</span> : desktopItems.map((item) => (
            <button type="button" key={item.menu_key} onClick={() => goTo(item)} className="whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:px-2.5 lg:text-sm">
              {label(item)}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          {settings?.appointment_enabled && (
            <button type="button" onClick={() => document.getElementById("appointments")?.scrollIntoView({ behavior:"smooth" })} className="hidden items-center gap-1 rounded-lg bg-primary px-2.5 py-2 text-xs font-semibold text-primary-foreground sm:flex lg:px-3" data-ocid="public.appointment.button">
              <CalendarDays className="h-4 w-4" />{language === "bn" ? settings.appointment_label_bn : settings.appointment_label_en}
            </button>
          )}
          {settings?.emergency_enabled && settings.emergency_phone && (
            <button type="button" onClick={onEmergency} className="hidden items-center gap-1 rounded-lg border border-destructive/30 px-2 py-2 text-xs font-semibold text-destructive lg:flex" data-ocid="public.emergency.button">
              <AlertTriangle className="h-4 w-4" />{language === "bn" ? settings.emergency_label_bn : settings.emergency_label_en}
            </button>
          )}
          {settings?.staff_login_enabled && (
            <button type="button" onClick={onStaffLogin} className="hidden items-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold lg:flex" data-ocid="public.staff.button">
              <Stethoscope className="h-4 w-4" />{language === "bn" ? settings.staff_login_label_bn : settings.staff_login_label_en}
            </button>
          )}
          {settings?.admin_login_enabled && (
            <button type="button" onClick={onAdminLogin} className="hidden items-center gap-1 rounded-lg border border-amber-300 px-2 py-2 text-xs font-semibold text-amber-700 lg:flex" data-ocid="public.admin.button">
              <ShieldCheck className="h-4 w-4" />{language === "bn" ? settings.admin_login_label_bn : settings.admin_login_label_en}
            </button>
          )}
          <button type="button" className="rounded-lg p-2 hover:bg-accent md:hidden" aria-expanded={open} aria-label={open ? "Close navigation menu" : "Open navigation menu"} onClick={() => setOpen((value) => !value)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity:0,height:0 }} animate={{ opacity:1,height:"auto" }} exit={{ opacity:0,height:0 }} className="max-h-[70vh] overflow-y-auto border-t border-border bg-background px-4 pb-4 md:hidden" aria-label="Mobile public navigation">
            {mobileItems.map((item) => (
              <button type="button" key={item.menu_key} onClick={() => goTo(item)} className="block w-full border-b border-border/60 py-3 text-left text-sm font-medium">{label(item)}</button>
            ))}
            {settings?.appointment_enabled && <button type="button" onClick={() => { setOpen(false); document.getElementById("appointments")?.scrollIntoView({ behavior:"smooth" }); }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"><CalendarDays className="h-4 w-4" />{language === "bn" ? settings.appointment_label_bn : settings.appointment_label_en}</button>}
            {settings?.emergency_enabled && settings.emergency_phone && <button type="button" onClick={() => { setOpen(false); onEmergency(); }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-destructive/30 px-4 py-3 text-sm font-bold text-destructive"><AlertTriangle className="h-4 w-4" />{language === "bn" ? settings.emergency_label_bn : settings.emergency_label_en}</button>}
            {settings?.staff_login_enabled && <button type="button" onClick={() => { setOpen(false); onStaffLogin(); }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-bold"><Stethoscope className="h-4 w-4" />{language === "bn" ? settings.staff_login_label_bn : settings.staff_login_label_en}</button>}
            {settings?.admin_login_enabled && <button type="button" onClick={() => { setOpen(false); onAdminLogin(); }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 px-4 py-3 text-sm font-bold text-amber-700"><ShieldCheck className="h-4 w-4" />{language === "bn" ? settings.admin_login_label_bn : settings.admin_login_label_en}</button>}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
