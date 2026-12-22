import type { PublicNavigationItem, PublicNavigationSettings } from "@/types/publicNavigation";

export function isSafeExternalUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeInternalUrl(value: string): boolean {
  return /^\/(?!\/)/.test(value) || /^#[a-zA-Z][a-zA-Z0-9_-]*$/.test(value);
}

export function navigateToSection(sectionId: string): boolean {
  const id = sectionId.replace(/^#/, "");
  if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id)) return false;
  const target = document.getElementById(id);
  if (!target) return false;
  const header = document.querySelector("header");
  const offset = header?.getBoundingClientRect().height ?? 64;
  const top = window.scrollY + target.getBoundingClientRect().top - offset;
  window.history.pushState(null, "", `#${id}`);
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  return true;
}

export function navigatePublicDestination(item: PublicNavigationItem): void {
  const value = item.destination_value.trim();
  if (item.destination_type === "external") {
    if (isSafeExternalUrl(value)) window.open(value, "_blank", "noopener,noreferrer");
    return;
  }
  if (item.destination_type === "internal") {
    if (isSafeInternalUrl(value)) {
      if (value.startsWith("#")) navigateToSection(value);
      else window.location.assign(value);
    }
    return;
  }
  navigateToSection(value);
}

export function navigateActionUrl(type: "appointment" | "staff" | "admin", settings: PublicNavigationSettings | null): void {
  if (!settings) return;
  const key = type === "appointment" ? "appointment_url" : type === "staff" ? "staff_login_url" : "admin_login_url";
  const value = settings[key].trim();
  if (!value) return;
  if (value.startsWith("#")) {
    navigateToSection(value);
  } else if (isSafeInternalUrl(value)) {
    window.location.assign(value);
  } else if (isSafeExternalUrl(value)) {
    window.open(value, "_blank", "noopener,noreferrer");
  }
}

export function emergencyTelephoneUrl(phone: string): string | null {
  const normalized = phone.trim();
  return /^\+?[0-9]{7,20}$/.test(normalized) ? `tel:${normalized}` : null;
}

export function whatsappUrl(value: string): string | null {
  const digits = value.replace(/[^0-9]/g, "");
  return /^\d{7,20}$/.test(digits) ? `https://wa.me/${digits}` : null;
}
