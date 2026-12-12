import { useEffect, useState } from "react";
import { publicNavigationService } from "@/services/publicNavigation";
import type { PublicNavigationItem, PublicNavigationSettings } from "@/types/publicNavigation";

const fallbackItems: PublicNavigationItem[] = [
  { menu_key:"home",label_en:"Home",label_bn:"হোম",destination_type:"section",destination_value:"top",display_order:1,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"about",label_en:"About the Clinic",label_bn:"ক্লিনিক সম্পর্কে",destination_type:"internal",destination_value:"/clinic",display_order:2,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"doctors",label_en:"Our Doctors",label_bn:"আমাদের ডাক্তারবৃন্দ",destination_type:"section",destination_value:"doctors-section",display_order:3,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"chambers",label_en:"Chambers",label_bn:"চেম্বার",destination_type:"section",destination_value:"chamber",display_order:4,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"appointments",label_en:"Appointments",label_bn:"অ্যাপয়েন্টমেন্ট",destination_type:"section",destination_value:"appointments",display_order:5,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"education",label_en:"Patient Education",label_bn:"রোগী শিক্ষা",destination_type:"section",destination_value:"patient-education",display_order:6,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"classroom",label_en:"Classroom",label_bn:"ক্লাসরুম",destination_type:"section",destination_value:"classroom",display_order:7,is_active:1,show_desktop:1,show_mobile:1 },
  { menu_key:"contact",label_en:"Contact / Emergency",label_bn:"যোগাযোগ / জরুরি",destination_type:"section",destination_value:"contact-emergency",display_order:8,is_active:1,show_desktop:1,show_mobile:1 },
];

export function usePublicNavigation() {
  const [items, setItems] = useState<PublicNavigationItem[]>(fallbackItems);
  const [settings, setSettings] = useState<PublicNavigationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.all([publicNavigationService.list(), publicNavigationService.settings()])
      .then(([menu, action]) => {
        if (!active) return;
        setItems(menu.items?.length ? menu.items : fallbackItems);
        setSettings(action.settings);
        setError("");
      })
      .catch((cause) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Could not load public navigation.");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return { items, settings, loading, error };
}
