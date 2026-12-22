import { p as post, g as get, at as upload } from "./index-Cuoo_Fdw.js";
function normalizeDoctorProfile(profile) {
  var _a;
  const doctorId = profile.doctor_id ?? profile.id;
  return {
    ...profile,
    id: doctorId,
    doctor_id: doctorId,
    display_name: ((_a = profile.name) == null ? void 0 : _a.trim()) || profile.display_name || "",
    professional_title: profile.professional_title ?? profile.designation ?? profile.specialty,
    profile_status: profile.profile_status ?? profile.status
  };
}
function findDoctorProfileById(profiles, selectedId) {
  const id = Number(selectedId);
  if (!Number.isInteger(id) || id < 1) return null;
  return profiles.find((profile) => profile.id === id) ?? null;
}
const doctorProfileService = {
  publicList: async () => {
    const result = await get(
      "/doctor-profiles/public-list.php"
    );
    return { doctors: (result.doctors ?? []).map(normalizeDoctorProfile) };
  },
  publicDetail: (slugOrId) => get(
    "/doctor-profiles/public-detail.php",
    typeof slugOrId === "number" ? { doctor_id: slugOrId } : { slug: slugOrId }
  ).then((result) => ({ doctor: normalizeDoctorProfile(result.doctor) })),
  adminList: async () => {
    const result = await get(
      "/doctor-profiles/admin-list.php"
    );
    return {
      doctors: (result.doctors ?? []).map(normalizeDoctorProfile),
      linkRequests: result.link_requests ?? [],
      linkHistory: result.link_history ?? []
    };
  },
  save: (profile) => post("/doctor-profiles/save.php", profile),
  status: (id, action) => post("/doctor-profiles/status.php", { id, action }),
  migrate: (profiles) => post("/doctor-profiles/migrate.php", {
    profiles
  }),
  uploadPhoto: (file) => {
    const form = new FormData();
    form.append("photo", file);
    return upload("/doctor-profiles/upload-photo.php", form);
  },
  permanentDelete: (id) => post("/doctor-profiles/permanent-delete.php", { id, confirm: true }),
  saveChamber: (chamber) => post("/doctor-profiles/chamber-save.php", chamber),
  linkStatus: () => get("/doctor-profiles/link-status.php"),
  requestLink: (doctorProfileId, gmail) => post(
    "/doctor-profiles/link-request.php",
    { doctor_profile_id: doctorProfileId, gmail }
  ),
  linkAction: (action, options) => post("/doctor-profiles/link-action.php", {
    action,
    request_id: options.requestId,
    doctor_profile_id: options.doctorProfileId,
    note: options.note
  })
};
export {
  doctorProfileService as d,
  findDoctorProfileById as f
};
