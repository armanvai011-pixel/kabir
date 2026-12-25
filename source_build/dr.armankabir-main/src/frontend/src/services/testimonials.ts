import { get, post } from "../lib/apiClient";
import type { Testimonial } from "./landing";

export interface AdminTestimonial extends Testimonial {
  status: "draft" | "pending" | "approved" | "published" | "rejected" | "archived" | "trashed";
  consentStatus: "not_requested" | "pending" | "granted" | "withdrawn";
  patientName: string;
  createdAt?: string;
  updatedAt?: string;
  isPublished?: boolean;
}

export const testimonialService = {
  async publicList(page = 1): Promise<Testimonial[]> {
    const result = await get<{ items: Array<Record<string, unknown> & Testimonial> }>("/testimonials/public_list.php", { page, limit: 24 });
    return result.items;
  },
  async adminList(page = 1, status = "", search = ""): Promise<{ items: AdminTestimonial[]; total: number }> {
    const result = await get<{ items: Array<Record<string, unknown>>; pagination: { total: number } }>(
      "/testimonials/admin_list.php",
      { page, limit: 24, status, search },
    );
    return {
      items: result.items.map((item) => ({
        id: String(item.id),
        patientName: String(item.display_name || item.patient_name || "Verified Patient"),
        patientNameBn: String(item.display_name_bn || item.patient_name_bn || ""),
        quote: String(item.testimonial_text || ""),
        quoteBn: String(item.testimonial_text_bn || ""),
        rating: Number(item.rating || 5),
        date: item.testimonial_date ? String(item.testimonial_date) : undefined,
        status: String(item.status || "draft") as AdminTestimonial["status"],
        consentStatus: String(item.consent_status || "not_requested") as AdminTestimonial["consentStatus"],
        isPublished: Number(item.is_published || 0) === 1,
        createdAt: item.created_at ? String(item.created_at) : undefined,
        updatedAt: item.updated_at ? String(item.updated_at) : undefined,
      })),
      total: result.pagination.total,
    };
  },
  async summary(): Promise<Record<string, number>> {
    const result = await get<{ summary: Record<string, number> }>("/testimonials/summary.php");
    return result.summary;
  },
  async create(data: Record<string, unknown>): Promise<{ id: number }> {
    return post<{ id: number }>("/testimonials/create.php", data);
  },
  async publicSubmit(data: Record<string, unknown>): Promise<{ id: number; status: string }> {
    return post<{ id: number; status: string }>("/testimonials/public-submit.php", data);
  },
  async update(data: Record<string, unknown>): Promise<{ id: number; status: string }> {
    return post<{ id: number; status: string }>("/testimonials/update.php", data);
  },
  async status(id: number, action: string, reason?: string): Promise<void> {
    await post("/testimonials/status.php", { id, action, reason });
  },
  async remove(id: number): Promise<void> {
    await post("/testimonials/delete.php", { id });
  },
  async restore(id: number): Promise<void> {
    await post("/testimonials/restore.php", { id });
  },
  async permanentDelete(id: number): Promise<void> {
    await post("/testimonials/permanent_delete.php", { id, confirm: true });
  },
};
