import { p as post, g as get } from "./index-BC_tv6R8.js";
const publicNavigationService = {
  list: () => get("/public-navigation/list.php"),
  settings: () => get("/public-navigation/settings.php"),
  adminList: () => get("/admin/public-navigation/list.php"),
  save: (payload) => post("/admin/public-navigation/save.php", payload),
  reorder: (items) => post("/admin/public-navigation/reorder.php", { items }),
  publish: () => post("/admin/public-navigation/publish.php", {}),
  rollback: (versionId) => post("/admin/public-navigation/rollback.php", { version_id: versionId }),
  deleteItem: (id) => post("/admin/public-navigation/delete.php", { id })
};
export {
  publicNavigationService as p
};
