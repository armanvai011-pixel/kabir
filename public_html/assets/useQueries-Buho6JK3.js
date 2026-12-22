import { b1 as QueryObserver, b2 as hasPreviousPage, b3 as hasNextPage, b4 as useBaseQuery, p as post, g as get, b0 as del, a7 as useQuery, ao as useQueryClient } from "./index-B3fWW_kT.js";
import { m as mapFromApi, b as mapListFromApi, p as parseJsonArray, t as toNumber, u as useMutation, a as appointmentService } from "./appointments-i67ebf5F.js";
var InfiniteQueryObserver = class extends QueryObserver {
  constructor(client, options) {
    super(client, options);
  }
  bindMethods() {
    super.bindMethods();
    this.fetchNextPage = this.fetchNextPage.bind(this);
    this.fetchPreviousPage = this.fetchPreviousPage.bind(this);
  }
  setOptions(options) {
    options._type = "infinite";
    super.setOptions(options);
  }
  getOptimisticResult(options) {
    options._type = "infinite";
    return super.getOptimisticResult(options);
  }
  fetchNextPage(options) {
    return this.fetch({
      ...options,
      meta: {
        fetchMore: { direction: "forward" }
      }
    });
  }
  fetchPreviousPage(options) {
    return this.fetch({
      ...options,
      meta: {
        fetchMore: { direction: "backward" }
      }
    });
  }
  createResult(query, options) {
    var _a, _b;
    const { state } = query;
    const parentResult = super.createResult(query, options);
    const { isFetching, isRefetching, isError, isRefetchError } = parentResult;
    const fetchDirection = (_b = (_a = state.fetchMeta) == null ? void 0 : _a.fetchMore) == null ? void 0 : _b.direction;
    const isFetchNextPageError = isError && fetchDirection === "forward";
    const isFetchingNextPage = isFetching && fetchDirection === "forward";
    const isFetchPreviousPageError = isError && fetchDirection === "backward";
    const isFetchingPreviousPage = isFetching && fetchDirection === "backward";
    const result = {
      ...parentResult,
      fetchNextPage: this.fetchNextPage,
      fetchPreviousPage: this.fetchPreviousPage,
      hasNextPage: hasNextPage(options, state.data),
      hasPreviousPage: hasPreviousPage(options, state.data),
      isFetchNextPageError,
      isFetchingNextPage,
      isFetchPreviousPageError,
      isFetchingPreviousPage,
      isRefetchError: isRefetchError && !isFetchNextPageError && !isFetchPreviousPageError,
      isRefetching: isRefetching && !isFetchingNextPage && !isFetchingPreviousPage
    };
    return result;
  }
};
function useInfiniteQuery(options, queryClient) {
  return useBaseQuery(
    options,
    InfiniteQueryObserver
  );
}
const patientMapping = {
  id: "id",
  fullName: "full_name",
  nameBn: "name_bn",
  dateOfBirth: "date_of_birth",
  gender: "gender",
  phone: "phone",
  email: "email",
  address: "address",
  bloodGroup: "blood_group",
  weight: "weight",
  height: "height",
  allergies: "allergies",
  chronicConditions: "chronic_conditions",
  pastSurgicalHistory: "past_surgical_history",
  patientType: "patient_type",
  createdAt: "created_at",
  registerNumber: "register_number",
  photo: "photo_url",
  department: "department",
  bedNumber: "bed_number",
  ward: "ward",
  hospitalName: "hospital_name",
  admittedOn: "admitted_on",
  admissionDate: "admission_date",
  dischargeDate: "discharge_date",
  isAdmitted: "is_admitted",
  status: "status",
  signUpEnabled: "sign_up_enabled",
  edd: "edd",
  lmpDate: "lmp_date",
  consultantAssignment: "consultant_assignment",
  registrationComplete: "registration_complete"
};
const patientTransforms = {
  id: (v) => toNumber(v),
  weight: (v) => toNumber(v),
  height: (v) => toNumber(v),
  allergies: (v) => parseJsonArray(v),
  chronicConditions: (v) => parseJsonArray(v),
  isAdmitted: (v) => v === 1 || v === true || v === "1",
  registrationComplete: (v) => v === 1 || v === true || v === "1",
  signUpEnabled: (v) => v === 1 || v === true || v === "1"
};
const patientService = {
  /** Get all patients (with optional limit) */
  async getAll(limit = 100, page = 1) {
    var _a;
    const result = await get(
      "/patients/list.php",
      { limit: String(limit), page: String(page) }
    );
    return {
      items: mapListFromApi(result.items, patientMapping, patientTransforms),
      total: (_a = result.pagination) == null ? void 0 : _a.total
    };
  },
  /** Search patients by query */
  async search(query) {
    const result = await get("/patients/list.php", {
      search: query,
      limit: "50"
    });
    return mapListFromApi(result.items, patientMapping, patientTransforms);
  },
  /** Get a single patient by ID */
  async getById(id) {
    try {
      const result = await get("/patients/get.php", { id: String(id) });
      return mapFromApi(result, patientMapping, patientTransforms);
    } catch {
      return null;
    }
  },
  /** Create a new patient */
  async create(data) {
    const payload = {
      fullName: data.fullName,
      nameBn: data.nameBn || null,
      dateOfBirth: data.dateOfBirth || null,
      gender: data.gender ?? "male",
      phone: data.phone || null,
      email: data.email || null,
      address: data.address || null,
      bloodGroup: data.bloodGroup || null,
      weight: data.weight ?? null,
      height: data.height ?? null,
      allergies: data.allergies ?? [],
      chronicConditions: data.chronicConditions ?? [],
      pastSurgicalHistory: data.pastSurgicalHistory || null,
      patientType: data.patientType ?? "outdoor",
      photo: data.photo || null,
      registrationComplete: data.registrationComplete !== false,
      reusePatientId: data.reusePatientId ?? null,
      registrationSource: data.registrationSource ?? "staff"
    };
    const result = await post("/patients/create.php", payload);
    return mapFromApi(result, patientMapping, patientTransforms);
  },
  /** Update an existing patient */
  async update(data) {
    const payload = { id: data.id };
    if (data.fullName !== void 0) payload.fullName = data.fullName;
    if (data.nameBn !== void 0) payload.nameBn = data.nameBn;
    if (data.dateOfBirth !== void 0) payload.dateOfBirth = data.dateOfBirth;
    if (data.gender !== void 0) payload.gender = data.gender;
    if (data.phone !== void 0) payload.phone = data.phone;
    if (data.email !== void 0) payload.email = data.email;
    if (data.address !== void 0) payload.address = data.address;
    if (data.bloodGroup !== void 0) payload.bloodGroup = data.bloodGroup;
    if (data.weight !== void 0) payload.weight = data.weight;
    if (data.height !== void 0) payload.height = data.height;
    if (data.allergies !== void 0) payload.allergies = data.allergies;
    if (data.chronicConditions !== void 0) payload.chronicConditions = data.chronicConditions;
    if (data.pastSurgicalHistory !== void 0) payload.pastSurgicalHistory = data.pastSurgicalHistory;
    if (data.patientType !== void 0) payload.patientType = data.patientType;
    if (data.photo !== void 0) payload.photo = data.photo;
    if (data.registrationComplete !== void 0) payload.registrationComplete = data.registrationComplete;
    const result = await post("/patients/update.php", payload);
    return mapFromApi(result, patientMapping, patientTransforms);
  },
  /** Delete a patient */
  async delete(id, reason = "Archived from Patient Dashboard", confirmed = true) {
    await post("/patients/delete.php", { id, reason, confirmed });
  }
};
const patients = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  patientService
}, Symbol.toStringTag, { value: "Module" }));
const visitMapping = {
  id: "id",
  patientId: "patient_id",
  visitDate: "visit_date",
  chiefComplaint: "chief_complaint",
  historyOfPresentIllness: "history_of_present_illness",
  vitalSigns: "vital_signs",
  physicalExamination: "physical_examination",
  diagnosis: "diagnosis",
  notes: "notes",
  visitType: "visit_type",
  createdAt: "created_at",
  responsibleDoctorId: "responsible_doctor_id",
  createdByUserId: "created_by_user_id"
};
const visitTransforms = {
  id: (v) => toNumber(v) ?? 0,
  patientId: (v) => toNumber(v) ?? 0,
  responsibleDoctorId: (v) => toNumber(v),
  createdByUserId: (v) => toNumber(v),
  vitalSigns: (v) => v && typeof v === "object" ? v : null
};
const visitService = {
  /** Get all visits for a patient */
  async getByPatient(patientId) {
    const result = await get("/visits/list.php", { patient_id: String(patientId) });
    return mapListFromApi(result.items, visitMapping, visitTransforms);
  },
  /** Get a single visit by ID */
  async getById(id) {
    try {
      const result = await get("/visits/get.php", { id: String(id) });
      return mapFromApi(result, visitMapping, visitTransforms);
    } catch {
      return null;
    }
  },
  /** Create a new visit — PHP reads camelCase */
  async create(data) {
    const payload = {
      patientId: data.patientId,
      visitDate: data.visitDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      chiefComplaint: data.chiefComplaint || null,
      historyOfPresentIllness: data.historyOfPresentIllness || null,
      vitalSigns: data.vitalSigns || null,
      physicalExamination: data.physicalExamination || null,
      diagnosis: data.diagnosis || null,
      notes: data.notes || null,
      visitType: data.visitType ?? "outpatient",
      clinicalContext: data.clinicalContext ?? null
    };
    const result = await post("/visits/create.php", payload);
    return mapFromApi(result, visitMapping, visitTransforms);
  },
  /** Update an existing visit — PHP reads camelCase */
  async update(data) {
    const payload = {
      id: data.id,
      patientId: data.patientId
    };
    if (data.visitDate !== void 0) payload.visitDate = data.visitDate;
    if (data.chiefComplaint !== void 0) payload.chiefComplaint = data.chiefComplaint;
    if (data.historyOfPresentIllness !== void 0) payload.historyOfPresentIllness = data.historyOfPresentIllness;
    if (data.vitalSigns !== void 0) payload.vitalSigns = data.vitalSigns;
    if (data.physicalExamination !== void 0) payload.physicalExamination = data.physicalExamination;
    if (data.diagnosis !== void 0) payload.diagnosis = data.diagnosis;
    if (data.notes !== void 0) payload.notes = data.notes;
    if (data.visitType !== void 0) payload.visitType = data.visitType;
    if (data.clinicalContext !== void 0) payload.clinicalContext = data.clinicalContext;
    const result = await post("/visits/update.php", payload);
    return mapFromApi(result, visitMapping, visitTransforms);
  },
  /** Delete a visit */
  async delete(id, _patientId) {
    await del("/visits/delete.php", { id });
  },
  /** Search visits */
  async search(query) {
    const result = await get("/visits/list.php", { search: query });
    return mapListFromApi(result.items, visitMapping, visitTransforms);
  }
};
const prescriptionMapping = {
  id: "id",
  patientId: "patient_id",
  visitId: "visit_id",
  appointmentId: "appointment_id",
  admissionId: "admission_id",
  prescriptionDate: "prescription_date",
  diagnosis: "diagnosis",
  medications: "medications",
  notes: "notes",
  advice: "advice",
  followUpDate: "follow_up_date",
  sourceType: "source_type",
  status: "status",
  referenceNumber: "reference_number",
  signedBy: "signed_by",
  prescribingDoctorId: "prescribing_doctor_id",
  signingDoctorId: "signing_doctor_id",
  createdByUserId: "created_by_user_id",
  signedAt: "signed_at",
  approvedBy: "approved_by",
  approvedAt: "approved_at",
  rejectionFeedback: "rejection_feedback",
  createdAt: "created_at"
};
const prescriptionTransforms = {
  id: (v) => toNumber(v),
  patientId: (v) => toNumber(v),
  visitId: (v) => toNumber(v),
  prescribingDoctorId: (v) => toNumber(v),
  signingDoctorId: (v) => toNumber(v),
  createdByUserId: (v) => toNumber(v),
  medications: (v) => Array.isArray(v) ? v.map((med) => ({
    ...med,
    drugForm: med.drugForm ?? med.drug_form,
    genericName: med.genericName ?? med.generic_name,
    doseUnit: med.doseUnit ?? med.dose_unit,
    quantity: med.quantity,
    refillCount: med.refillCount ?? med.refill_count,
    timingInstructions: med.timingInstructions ?? med.timing_instructions,
    drugName: med.drugName ?? med.drug_name,
    isControlled: med.isControlled ?? med.is_controlled,
    dispensedAs: med.dispensedAs ?? med.dispensed_as,
    substitutedBrand: med.substitutedBrand ?? med.substituted_brand
  })) : []
};
const prescriptionService = {
  /** Load the server-derived clinical context for a saved visit */
  async getVisitContext(visitId) {
    return get("/visits/prescription-context.php", {
      visit_id: String(visitId)
    });
  },
  /** Get all prescriptions for a patient */
  async getByPatient(patientId) {
    const result = await get(
      "/prescriptions/list.php",
      { patient_id: String(patientId) }
    );
    const items = Array.isArray(result) ? result : result.items ?? [];
    return mapListFromApi(items, prescriptionMapping, prescriptionTransforms);
  },
  /** Get a single prescription by ID */
  async getById(id) {
    try {
      const result = await get("/prescriptions/get.php", { id: String(id) });
      return mapFromApi(result, prescriptionMapping, prescriptionTransforms);
    } catch {
      return null;
    }
  },
  /** Create a new prescription */
  async create(data) {
    const result = await post("/prescriptions/create.php", {
      patientId: data.patientId,
      visitId: data.visitId ?? null,
      appointmentId: data.appointmentId ?? null,
      admissionId: data.admissionId ?? null,
      prescriptionDate: data.prescriptionDate,
      diagnosis: data.diagnosis ?? null,
      medications: data.medications,
      notes: data.notes ?? null,
      advice: data.advice ?? null,
      followUpDate: data.followUpDate ?? null,
      sourceType: data.sourceType ?? "opd",
      status: data.status,
      validUntil: data.validUntil ?? null
    });
    const rxId = result == null ? void 0 : result.id;
    if (rxId) return await this.getById(rxId);
    return result;
  },
  /** Update an existing prescription — PHP reads camelCase */
  async update(data) {
    await post("/prescriptions/update.php", {
      id: data.id,
      patientId: data.patientId,
      visitId: data.visitId,
      prescriptionDate: data.prescriptionDate,
      diagnosis: data.diagnosis,
      medications: data.medications,
      notes: data.notes,
      advice: data.advice,
      followUpDate: data.followUpDate,
      validUntil: data.validUntil
    });
  },
  /** Cancel a prescription (server creates a history-preserving cancellation) */
  async cancel(id, reason) {
    await post("/prescriptions/delete.php", { id, reason });
  },
  /** Compatibility wrapper: prescriptions are never hard-deleted. */
  async delete(id, _patientId, reason = "Cancelled from the prescription interface") {
    await this.cancel(id, reason);
  },
  /** Submit, approve, reject, issue, amend or cancel through server-authoritative transitions */
  async action(id, action, data = {}) {
    return post("/prescriptions/action.php", { id, action, ...data });
  },
  async recordAdministration(data) {
    return post("/prescriptions/administration-create.php", data);
  },
  async getAdministrationHistory(patientId, prescriptionId) {
    const result = await get("/prescriptions/administration-list.php", {
      patient_id: String(patientId),
      ...prescriptionId ? { prescription_id: String(prescriptionId) } : {}
    });
    return Array.isArray(result) ? result : result.items ?? [];
  },
  /** Search prescriptions */
  async search(query) {
    const result = await get("/prescriptions/list.php", { search: query });
    const items = Array.isArray(result) ? result : [];
    return mapListFromApi(items, prescriptionMapping, prescriptionTransforms);
  }
};
const clinicalNotesService = {
  // ── Encounters ───────────────────────────────────────────────────────────────
  /** Get all encounters for a patient */
  async getEncountersByPatient(patientId) {
    return get("/clinical/encounters-list.php", { patient_id: patientId });
  },
  /** Create a new encounter */
  async createEncounter(patientId, encounterData) {
    return post("/clinical/encounters-create.php", {
      patient_id: patientId,
      ...encounterData
    });
  },
  // ── Observations ─────────────────────────────────────────────────────────────
  /** Get all observations for a patient */
  async getObservationsByPatient(patientId) {
    return get("/clinical/observations-list.php", { patient_id: patientId });
  },
  /** Create a new observation */
  async createObservation(patientId, observationData) {
    return post("/clinical/observations-create.php", {
      patient_id: patientId,
      ...observationData
    });
  },
  // ── Clinical Notes ───────────────────────────────────────────────────────────
  /** Get all clinical notes for a patient */
  async getNotesByPatient(patientId) {
    return get("/clinical/notes-list.php", { patient_id: patientId });
  },
  /** Create a new clinical note */
  async createNote(patientId, noteData) {
    return post("/clinical/notes-create.php", {
      patient_id: patientId,
      ...noteData
    });
  },
  /** Delete a clinical note */
  async deleteNote(id) {
    await del("/clinical/notes-delete.php", { id });
  },
  // ── Orders ───────────────────────────────────────────────────────────────────
  /** Get all clinical orders for a patient */
  async getOrdersByPatient(patientId) {
    return get("/clinical/orders-list.php", { patient_id: patientId });
  },
  /** Create a new clinical order */
  async createOrder(patientId, orderData) {
    return post("/clinical/orders-create.php", {
      patient_id: patientId,
      ...orderData
    });
  },
  /** Delete an order */
  async deleteOrder(id) {
    await del("/clinical/orders-delete.php", { id });
  }
};
const vitalService = {
  /** Get all vitals for a patient */
  async getByPatient(patientId) {
    const result = await get("/vitals/list.php", { patient_id: patientId });
    return result.items ?? [];
  },
  /** Create a new vital signs record */
  async create(data) {
    return post("/vitals/create.php", {
      patient_id: data.patientId,
      ...data.vitalSigns,
      recorded_at: data.recordedAt
    });
  },
  /** Get the latest vitals for a patient */
  async getLatest(patientId) {
    try {
      return await get("/vitals/latest.php", { patient_id: patientId });
    } catch {
      return null;
    }
  }
};
const admissionService = {
  // ── Admissions ───────────────────────────────────────────────────────────────
  /** Get admission history for a patient */
  async getByPatient(patientId) {
    return get("/admissions/list.php", { patient_id: patientId });
  },
  /** Create a new admission */
  async admit(data) {
    return post("/admissions/create.php", {
      patientId: data.patientId,
      ward: data.ward,
      bedNumber: data.bedNumber,
      admissionDate: data.admissionDate,
      department: data.department,
      diagnosis: data.diagnosis,
      admittingDoctorProfileId: data.responsibleDoctorProfileId
    });
  },
  /** Discharge a patient */
  async discharge(admissionId, data) {
    await post("/admissions/discharge.php", {
      id: admissionId,
      dischargeSummary: data.dischargeSummary
    });
  },
  // ── Beds ─────────────────────────────────────────────────────────────────────
  /** Get all beds */
  async getAllBeds() {
    return get("/beds/list.php");
  },
  /** Get all beds in a ward */
  async getBedsByWard(ward) {
    return get("/beds/list.php", { ward });
  },
  /** Create a new bed */
  async createBed(data) {
    return post("/beds/create.php", data);
  },
  /** Assign a patient to a bed */
  async assignBed(bedId, patientId) {
    await post("/beds/assign.php", { bedId, patientId });
  },
  /** Release a bed */
  async releaseBed(bedId, status = "cleaning", notes) {
    await post("/beds/release.php", { bedId, status, notes });
  }
};
const patientSubmissionService = {
  list(patientId, status) {
    return get("/patients/submissions.php", {
      patient_id: patientId,
      status
    });
  },
  get(id) {
    return get("/patients/submissions.php", {
      submission_id: id
    });
  },
  submit(data) {
    return post("/patients/submissions.php", {
      action: "submit",
      ...data
    });
  },
  update(id, submissionData, title) {
    return post("/patients/submissions.php", {
      action: "update",
      submission_id: id,
      submission_data: submissionData,
      title
    });
  },
  withdraw(id) {
    return post("/patients/submissions.php", {
      action: "withdraw",
      submission_id: id
    });
  },
  review(id, status, note) {
    return post("/patients/submissions.php", {
      action: "review",
      submission_id: id,
      status,
      reviewer_note: note
    });
  }
};
function usePatientSubmissions(patientId) {
  return useQuery({
    queryKey: ["patient-submissions", patientId],
    queryFn: () => patientSubmissionService.list(patientId ?? void 0),
    enabled: patientId !== null
  });
}
function useSubmitPatientSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: patientSubmissionService.submit,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patient-submissions"] })
  });
}
function useWithdrawPatientSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => patientSubmissionService.withdraw(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patient-submissions"] })
  });
}
function useReviewPatientSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }) => patientSubmissionService.review(id, status, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patient-submissions"] })
  });
}
function usePatientOverview(patientId) {
  return useQuery({
    queryKey: ["patient-overview", patientId],
    queryFn: () => get("/patients/overview.php", { id: String(patientId) }),
    enabled: patientId !== null
  });
}
function usePatientMedicalHistory(patientId) {
  return useQuery({
    queryKey: ["patient-medical-history", patientId],
    queryFn: () => get("/patients/history.php", { patient_id: String(patientId) }),
    enabled: patientId !== null
  });
}
function usePatientTimeline(patientId, filters = {}) {
  return useInfiniteQuery({
    queryKey: ["patient-timeline", patientId, filters],
    enabled: patientId !== null,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      var _a;
      return get(
        "/patients/timeline.php",
        {
          patient_id: String(patientId),
          page: String(pageParam),
          limit: "25",
          date_from: filters.dateFrom,
          date_to: filters.dateTo,
          types: (_a = filters.types) == null ? void 0 : _a.join(",")
        }
      );
    },
    getNextPageParam: (lastPage, allPages) => {
      var _a;
      return ((_a = lastPage.pagination) == null ? void 0 : _a.has_more) ? allPages.length + 1 : void 0;
    }
  });
}
function useCreatePatientMedicalHistory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => post("/patients/history.php", data),
    onSuccess: (_, data) => qc.invalidateQueries({ queryKey: ["patient-medical-history", data.patient_id] })
  });
}
function useReviewPatientMedicalHistory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => post("/patients/history.php", data),
    onSuccess: (_, data) => qc.invalidateQueries({ queryKey: ["patient-medical-history", data.patient_id] })
  });
}
function useGetAllPatients() {
  return useQuery({ queryKey: ["patients"], queryFn: async () => (await patientService.getAll(100)).items });
}
function useGetPatient(id) {
  return useQuery({ queryKey: ["patient", id], queryFn: () => patientService.getById(id), enabled: id !== null });
}
function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => patientService.create(data), onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }) });
}
function useUpdatePatient() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => patientService.update(data), onSuccess: (_, data) => {
    qc.invalidateQueries({ queryKey: ["patients"] });
    qc.invalidateQueries({ queryKey: ["patient", data.id] });
    qc.invalidateQueries({ queryKey: ["patient-overview", data.id] });
  } });
}
function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => patientService.delete(id, reason, true),
    onSuccess: (_, data) => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["patient", data.id] });
    }
  });
}
function useGetVisitsByPatient(patientId) {
  return useQuery({ queryKey: ["visits", patientId], queryFn: () => visitService.getByPatient(patientId), enabled: patientId !== null });
}
function useCreateVisit() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => visitService.create(data), onSuccess: (_, data) => qc.invalidateQueries({ queryKey: ["visits", data.patientId] }) });
}
function useGetPrescriptionsByPatient(patientId) {
  return useQuery({ queryKey: ["prescriptions", patientId], queryFn: () => prescriptionService.getByPatient(patientId), enabled: patientId !== null });
}
function useCreatePrescription() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => prescriptionService.create(data), onSuccess: (_, data) => qc.invalidateQueries({ queryKey: ["prescriptions", data.patientId] }) });
}
function useGetEncountersByPatient(patientId) {
  return useQuery({ queryKey: ["encounters", patientId], queryFn: () => clinicalNotesService.getEncountersByPatient(patientId), enabled: patientId !== null });
}
function useGetClinicalNotesByPatient(patientId) {
  return useQuery({ queryKey: ["clinicalNotes", patientId], queryFn: () => clinicalNotesService.getNotesByPatient(patientId), enabled: patientId !== null });
}
function useCreateObservation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ patientId, observationData }) => clinicalNotesService.createObservation(patientId, observationData), onSuccess: (_, d) => qc.invalidateQueries({ queryKey: ["observations", d.patientId] }) });
}
function useCreateClinicalNote() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ patientId, noteData }) => clinicalNotesService.createNote(patientId, noteData), onSuccess: (_, d) => qc.invalidateQueries({ queryKey: ["clinicalNotes", d.patientId] }) });
}
function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ patientId, orderData }) => clinicalNotesService.createOrder(patientId, orderData), onSuccess: (_, d) => qc.invalidateQueries({ queryKey: ["orders", d.patientId] }) });
}
function useGetAppointmentsByPatient(patientId) {
  return useQuery({ queryKey: ["appointments", patientId], queryFn: () => appointmentService.getByPatient(patientId), enabled: patientId !== null });
}
function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => appointmentService.create(data), onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }) });
}
function useUpdateAppointment() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => appointmentService.update(data), onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }) });
}
function useGetVitalsByPatient(patientId) {
  return useQuery({ queryKey: ["vitals", patientId], queryFn: () => vitalService.getByPatient(patientId), enabled: patientId !== null });
}
function useGetAllBeds() {
  return useQuery({ queryKey: ["beds"], queryFn: () => admissionService.getAllBeds() });
}
function useCreateBed() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => admissionService.createBed(data), onSuccess: () => qc.invalidateQueries({ queryKey: ["beds"] }) });
}
function useAdmitPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => admissionService.admit(data),
    onSuccess: (_, data) => {
      qc.invalidateQueries({ queryKey: ["admissions", data.patientId] });
      qc.invalidateQueries({ queryKey: ["beds"] });
    }
  });
}
function useDischargePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const admissions = await admissionService.getByPatient(data.patientId);
      const activeAdmission = admissions.find((admission) => admission.status !== "discharged");
      if (!activeAdmission) {
        throw new Error("No active admission exists for this patient.");
      }
      return admissionService.discharge(Number(activeAdmission.id));
    },
    onSuccess: (_, data) => {
      qc.invalidateQueries({ queryKey: ["admissions", data.patientId] });
      qc.invalidateQueries({ queryKey: ["patient", data.patientId] });
      qc.invalidateQueries({ queryKey: ["beds"] });
    }
  });
}
function useCreateBedRecord() {
  return useCreateBed();
}
function useAssignBed() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data) => admissionService.assignBed(data.bedId, data.patientId), onSuccess: () => qc.invalidateQueries({ queryKey: ["beds"] }) });
}
function getDoctorEmail(email) {
  return "";
}
function loadFromAllDoctorKeys() {
  throw new Error("Business data must use a domain API service.");
}
function getVisitFormData() {
  throw new Error("Visit data must use visitService.");
}
function getPrescriptionHeaderImage() {
  throw new Error("Prescription headers must use the PHP API.");
}
function setPrescriptionHeaderImage() {
  throw new Error("Prescription headers must use the PHP API.");
}
function loadPrescriptionRecords() {
  throw new Error("Prescription records must use prescriptionService.");
}
function savePrescriptionRecords() {
  throw new Error("Prescription records must use prescriptionService.");
}
function autoPopulateDrugReminders() {
  throw new Error("Drug reminders must use the PHP API.");
}
export {
  getPrescriptionHeaderImage as A,
  useGetPatient as B,
  useGetVisitsByPatient as C,
  useGetPrescriptionsByPatient as D,
  useGetVitalsByPatient as E,
  usePatientOverview as F,
  useUpdatePatient as G,
  useDeletePatient as H,
  useDischargePatient as I,
  setPrescriptionHeaderImage as J,
  loadPrescriptionRecords as K,
  savePrescriptionRecords as L,
  autoPopulateDrugReminders as M,
  useCreateOrder as N,
  useCreateObservation as O,
  useCreateClinicalNote as P,
  patients as Q,
  useCreatePatient as a,
  admissionService as b,
  useGetAllBeds as c,
  useAssignBed as d,
  useCreateBedRecord as e,
  useCreateVisit as f,
  useCreatePrescription as g,
  useAdmitPatient as h,
  getVisitFormData as i,
  getDoctorEmail as j,
  usePatientTimeline as k,
  loadFromAllDoctorKeys as l,
  usePatientMedicalHistory as m,
  useCreatePatientMedicalHistory as n,
  useReviewPatientMedicalHistory as o,
  patientService as p,
  usePatientSubmissions as q,
  useSubmitPatientSubmission as r,
  useWithdrawPatientSubmission as s,
  useReviewPatientSubmission as t,
  useGetAllPatients as u,
  useGetEncountersByPatient as v,
  useGetClinicalNotesByPatient as w,
  useGetAppointmentsByPatient as x,
  useCreateAppointment as y,
  useUpdateAppointment as z
};
