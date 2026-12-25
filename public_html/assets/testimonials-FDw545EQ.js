import { h as createLucideIcon, p as post, g as get } from "./index-CAmt7JDJ.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
      key: "r04s7s"
    }
  ]
];
const Star = createLucideIcon("star", __iconNode);
const testimonialService = {
  async publicList(page = 1) {
    const result = await get("/testimonials/public_list.php", { page, limit: 24 });
    return result.items;
  },
  async adminList(page = 1, status = "", search = "") {
    const result = await get(
      "/testimonials/admin_list.php",
      { page, limit: 24, status, search }
    );
    return {
      items: result.items.map((item) => ({
        id: String(item.id),
        patientName: String(item.display_name || item.patient_name || "Verified Patient"),
        patientNameBn: String(item.display_name_bn || item.patient_name_bn || ""),
        quote: String(item.testimonial_text || ""),
        quoteBn: String(item.testimonial_text_bn || ""),
        rating: Number(item.rating || 5),
        date: item.testimonial_date ? String(item.testimonial_date) : void 0,
        status: String(item.status || "draft"),
        consentStatus: String(item.consent_status || "not_requested"),
        isPublished: Number(item.is_published || 0) === 1,
        createdAt: item.created_at ? String(item.created_at) : void 0,
        updatedAt: item.updated_at ? String(item.updated_at) : void 0
      })),
      total: result.pagination.total
    };
  },
  async summary() {
    const result = await get("/testimonials/summary.php");
    return result.summary;
  },
  async create(data) {
    return post("/testimonials/create.php", data);
  },
  async publicSubmit(data) {
    return post("/testimonials/public-submit.php", data);
  },
  async update(data) {
    return post("/testimonials/update.php", data);
  },
  async status(id, action, reason) {
    await post("/testimonials/status.php", { id, action, reason });
  },
  async remove(id) {
    await post("/testimonials/delete.php", { id });
  },
  async restore(id) {
    await post("/testimonials/restore.php", { id });
  },
  async permanentDelete(id) {
    await post("/testimonials/permanent_delete.php", { id, confirm: true });
  }
};
export {
  Star as S,
  testimonialService as t
};
