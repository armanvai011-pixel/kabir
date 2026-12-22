export type PublicDestinationType = "section" | "internal" | "external";

export interface PublicNavigationItem {
  id?: number;
  temp_id?: string;
  menu_key: string;
  label_en: string;
  label_bn: string;
  destination_type: PublicDestinationType;
  destination_value: string;
  display_order: number;
  is_active: number | boolean;
  show_desktop: number | boolean;
  show_mobile: number | boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PublicNavigationSettings {
  appointment_enabled: boolean;
  appointment_label_en: string;
  appointment_label_bn: string;
  appointment_url: string;
  emergency_enabled: boolean;
  emergency_label_en: string;
  emergency_label_bn: string;
  emergency_phone: string;
  emergency_whatsapp: string;
  staff_login_enabled: boolean;
  staff_login_label_en: string;
  staff_login_label_bn: string;
  staff_login_url: string;
  admin_login_enabled: boolean;
  admin_login_label_en: string;
  admin_login_label_bn: string;
  admin_login_url: string;
}

export interface PublicNavigationAdminData {
  items: PublicNavigationItem[];
  settings: Record<string, unknown>;
  draft_revision?: number;
  versions: Array<{ id: number; version_number: number; status: string; created_at: string; published_at: string | null }>;
  audit: unknown[];
}
