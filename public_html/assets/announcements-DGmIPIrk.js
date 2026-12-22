import { at as upload, p as post, g as get } from "./index-rsghUGzj.js";
const announcementService = {
  listPublic: () => get(
    "/announcements/public.php"
  ),
  getPublic: (id) => get(
    `/announcements/public-detail.php?id=${id}`
  ),
  listAdmin: () => get(
    "/announcements/admin-list.php"
  ),
  preview: (id) => get(
    `/announcements/preview.php?id=${id}`
  ),
  save: (record) => post("/announcements/save.php", record),
  remove: (id) => post("/announcements/delete.php", { id }),
  publish: (id, is_published) => post("/announcements/publish.php", {
    id,
    is_published
  }),
  toggle: (id, is_enabled) => post("/announcements/toggle.php", {
    id,
    is_enabled
  }),
  schedule: (id, start_at) => post(
    "/announcements/schedule.php",
    { id, start_at }
  ),
  archive: (id) => post("/announcements/archive.php", {
    id
  }),
  restore: (id) => post("/announcements/archive.php", {
    id,
    restore: true
  }),
  uploadImage: (file) => {
    const form = new FormData();
    form.append("image", file);
    return upload(
      "/announcements/upload-image.php",
      form
    );
  }
};
export {
  announcementService as a
};
