import { p as post, g as get } from "./index-BxaF5zqw.js";
const footerService = {
  getPublic: () => get("/footer/get.php"),
  getAdmin: () => get("/footer/get.php", { admin: "1" }),
  save: (config) => post("/footer/save.php", config),
  reset: () => post("/footer/reset.php", {}),
  migrate: () => post("/footer/migrate.php", {}),
  saveSocial: (link) => post("/footer/social-save.php", link),
  deleteSocial: (id) => post("/footer/social-delete.php", { stable_id: id }),
  saveQuick: (link) => post("/footer/quick-link-save.php", link),
  deleteQuick: (id) => post("/footer/quick-link-delete.php", { stable_id: id }),
  saveOpeningHours: (days) => post("/footer/opening-hours-save.php", { days })
};
export {
  footerService as f
};
