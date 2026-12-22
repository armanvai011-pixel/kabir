import { get, post } from "@/lib/apiClient";
import type { PublicNavigationAdminData, PublicNavigationItem, PublicNavigationSettings } from "@/types/publicNavigation";

export const publicNavigationService = {
  list: () => get<{ items: PublicNavigationItem[] }>("/public-navigation/list.php"),
  settings: () => get<{ settings: PublicNavigationSettings }>("/public-navigation/settings.php"),
  adminList: () => get<PublicNavigationAdminData>("/admin/public-navigation/list.php"),
  save: (payload: { items: PublicNavigationItem[]; settings: Record<string, unknown>; revision?: number }) =>
    post<{ saved: boolean; revision: number }>("/admin/public-navigation/save.php", payload),
  reorder: (items: Array<{ id: number }>) =>
    post<{ reordered: number }>("/admin/public-navigation/reorder.php", { items }),
  publish: () => post<{ version: number }>("/admin/public-navigation/publish.php", {}),
  rollback: (versionId: number) =>
    post<{ restored: boolean }>("/admin/public-navigation/rollback.php", { version_id: versionId }),
  deleteItem: (id: number) =>
    post<{ deleted: boolean }>("/admin/public-navigation/delete.php", { id }),
};
