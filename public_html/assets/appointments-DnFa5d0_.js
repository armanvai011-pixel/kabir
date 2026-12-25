var __typeError = (msg) => {
  throw TypeError(msg);
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
var _client, _currentResult, _currentMutation, _mutateOptions, _MutationObserver_instances, updateResult_fn, notify_fn, _a;
import { b5 as Subscribable, b6 as shallowEqualObjects, b7 as hashKey, b8 as getDefaultState, b9 as notifyManager, an as useQueryClient, r as reactExports, ba as noop, bb as shouldThrowError, g as get, b0 as del, p as post } from "./index-CAmt7JDJ.js";
var MutationObserver = (_a = class extends Subscribable {
  constructor(client, options) {
    super();
    __privateAdd(this, _MutationObserver_instances);
    __privateAdd(this, _client);
    __privateAdd(this, _currentResult);
    __privateAdd(this, _currentMutation);
    __privateAdd(this, _mutateOptions);
    __privateSet(this, _client, client);
    this.setOptions(options);
    this.bindMethods();
    __privateMethod(this, _MutationObserver_instances, updateResult_fn).call(this);
  }
  bindMethods() {
    this.mutate = this.mutate.bind(this);
    this.reset = this.reset.bind(this);
  }
  setOptions(options) {
    var _a2;
    const prevOptions = this.options;
    this.options = __privateGet(this, _client).defaultMutationOptions(options);
    if (!shallowEqualObjects(this.options, prevOptions)) {
      __privateGet(this, _client).getMutationCache().notify({
        type: "observerOptionsUpdated",
        mutation: __privateGet(this, _currentMutation),
        observer: this
      });
    }
    if ((prevOptions == null ? void 0 : prevOptions.mutationKey) && this.options.mutationKey && hashKey(prevOptions.mutationKey) !== hashKey(this.options.mutationKey)) {
      this.reset();
    } else if (((_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.state.status) === "pending") {
      __privateGet(this, _currentMutation).setOptions(this.options);
    }
  }
  onUnsubscribe() {
    var _a2;
    if (!this.hasListeners()) {
      (_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.removeObserver(this);
    }
  }
  onMutationUpdate(action) {
    __privateMethod(this, _MutationObserver_instances, updateResult_fn).call(this);
    __privateMethod(this, _MutationObserver_instances, notify_fn).call(this, action);
  }
  getCurrentResult() {
    return __privateGet(this, _currentResult);
  }
  reset() {
    var _a2;
    (_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.removeObserver(this);
    __privateSet(this, _currentMutation, void 0);
    __privateMethod(this, _MutationObserver_instances, updateResult_fn).call(this);
    __privateMethod(this, _MutationObserver_instances, notify_fn).call(this);
  }
  mutate(variables, options) {
    var _a2;
    __privateSet(this, _mutateOptions, options);
    (_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.removeObserver(this);
    __privateSet(this, _currentMutation, __privateGet(this, _client).getMutationCache().build(__privateGet(this, _client), this.options));
    __privateGet(this, _currentMutation).addObserver(this);
    return __privateGet(this, _currentMutation).execute(variables);
  }
}, _client = new WeakMap(), _currentResult = new WeakMap(), _currentMutation = new WeakMap(), _mutateOptions = new WeakMap(), _MutationObserver_instances = new WeakSet(), updateResult_fn = function() {
  var _a2;
  const state = ((_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.state) ?? getDefaultState();
  __privateSet(this, _currentResult, {
    ...state,
    isPending: state.status === "pending",
    isSuccess: state.status === "success",
    isError: state.status === "error",
    isIdle: state.status === "idle",
    mutate: this.mutate,
    reset: this.reset
  });
}, notify_fn = function(action) {
  notifyManager.batch(() => {
    var _a2, _b, _c, _d, _e, _f, _g, _h;
    if (__privateGet(this, _mutateOptions) && this.hasListeners()) {
      const variables = __privateGet(this, _currentResult).variables;
      const onMutateResult = __privateGet(this, _currentResult).context;
      const context = {
        client: __privateGet(this, _client),
        meta: this.options.meta,
        mutationKey: this.options.mutationKey
      };
      if ((action == null ? void 0 : action.type) === "success") {
        try {
          (_b = (_a2 = __privateGet(this, _mutateOptions)).onSuccess) == null ? void 0 : _b.call(
            _a2,
            action.data,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
        try {
          (_d = (_c = __privateGet(this, _mutateOptions)).onSettled) == null ? void 0 : _d.call(
            _c,
            action.data,
            null,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
      } else if ((action == null ? void 0 : action.type) === "error") {
        try {
          (_f = (_e = __privateGet(this, _mutateOptions)).onError) == null ? void 0 : _f.call(
            _e,
            action.error,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
        try {
          (_h = (_g = __privateGet(this, _mutateOptions)).onSettled) == null ? void 0 : _h.call(
            _g,
            void 0,
            action.error,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
      }
    }
    this.listeners.forEach((listener) => {
      listener(__privateGet(this, _currentResult));
    });
  });
}, _a);
function useMutation(options, queryClient) {
  const client = useQueryClient();
  const [observer] = reactExports.useState(
    () => new MutationObserver(
      client,
      options
    )
  );
  reactExports.useEffect(() => {
    observer.setOptions(options);
  }, [observer, options]);
  const result = reactExports.useSyncExternalStore(
    reactExports.useCallback(
      (onStoreChange) => observer.subscribe(notifyManager.batchCalls(onStoreChange)),
      [observer]
    ),
    () => observer.getCurrentResult(),
    () => observer.getCurrentResult()
  );
  const mutate = reactExports.useCallback(
    (variables, mutateOptions) => {
      observer.mutate(variables, mutateOptions).catch(noop);
    },
    [observer]
  );
  if (result.error && shouldThrowError(observer.options.throwOnError, [result.error])) {
    throw result.error;
  }
  return { ...result, mutate, mutateAsync: result.mutate };
}
function mapFromApi(raw, mapping, transforms) {
  if (!raw) return null;
  const result = {};
  for (const [camelField, snakeField] of Object.entries(mapping)) {
    let value = raw[snakeField];
    if (transforms == null ? void 0 : transforms[camelField]) {
      value = transforms[camelField](value);
    }
    result[camelField] = value ?? null;
  }
  return result;
}
function mapListFromApi(rawList, mapping, transforms) {
  if (!rawList || !Array.isArray(rawList)) return [];
  return rawList.map((item) => mapFromApi(item, mapping, transforms)).filter((item) => item !== null);
}
function parseJsonArray(value) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function toBoolean(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") return value === "1" || value === "true";
  return false;
}
function toNumber(value) {
  if (value === null || value === void 0 || value === "") return null;
  const n = Number(value);
  return isNaN(n) ? null : n;
}
const appointmentMapping = {
  id: "id",
  patientId: "patient_id",
  patientName: "patient_name",
  patientPhone: "patient_phone",
  doctorId: "doctor_id",
  doctorProfileId: "doctor_profile_id",
  doctorName: "doctor_name",
  appointmentDate: "appointment_date",
  appointmentTime: "appointment_time",
  serialNumber: "serial_number",
  type: "type",
  status: "status",
  chiefComplaint: "chief_complaint",
  notes: "notes",
  isPublicRequest: "is_public_request",
  createdBy: "created_by",
  createdAt: "created_at",
  updatedAt: "updated_at"
};
const appointmentTransforms = {
  id: (v) => toNumber(v),
  patientId: (v) => toNumber(v),
  doctorId: (v) => toNumber(v),
  doctorProfileId: (v) => toNumber(v),
  serialNumber: (v) => toNumber(v),
  createdBy: (v) => toNumber(v),
  isPublicRequest: (v) => toBoolean(v)
};
const appointmentService = {
  /** Central appointment payment operations */
  async getPaymentList(params = {}) {
    const result = await get("/appointments/payment.php", {
      action: "list",
      date: params.date,
      doctor_id: params.doctorId,
      payment_status: params.paymentStatus,
      search: params.search,
      limit: 200
    });
    return result.items ?? [];
  },
  async getPaymentDetail(appointmentId) {
    return get("/appointments/payment.php", { action: "detail", appointment_id: String(appointmentId) });
  },
  async ensurePaymentInvoice(appointmentId) {
    return post("/appointments/payment.php", { action: "ensure_invoice", appointment_id: appointmentId });
  },
  async recordPayment(appointmentId, amount, paymentMethod, idempotencyKey) {
    return post("/appointments/payment.php", {
      action: "record_payment",
      appointment_id: appointmentId,
      amount,
      payment_method: paymentMethod,
      idempotency_key: idempotencyKey
    });
  },
  async applyAdvance(appointmentId, advancePaymentId, amount) {
    return post("/appointments/payment.php", {
      action: "apply_advance",
      appointment_id: appointmentId,
      advance_payment_id: advancePaymentId,
      amount
    });
  },
  /** Submit a public booking request without exposing patient lookups. */
  async submitPublicRequest(data) {
    if (!data.doctorProfileId || data.doctorProfileId < 1) {
      throw new Error("A canonical doctor profile ID is required.");
    }
    return post("/appointments/public_create.php", {
      booking_type: data.bookingType,
      doctor_profile_id: data.doctorProfileId,
      chamber_id: data.chamberId ?? null,
      patient_name: data.patientName,
      patient_phone: data.patientPhone,
      appointment_date: data.appointmentDate,
      appointment_time: data.appointmentTime ?? "",
      reason: data.reason ?? "",
      chamber: data.chamber ?? "",
      hospital_name: data.hospitalName ?? "",
      bed_ward_number: data.bedWardNumber ?? "",
      admission_reason: data.admissionReason ?? "",
      referring_doctor: data.referringDoctor ?? ""
    });
  },
  /** Load public requests for the authenticated staff inbox. */
  async getPublicRequests() {
    const result = await get("/appointments/list.php", {
      public_request: 1,
      limit: 200
    });
    return result.items.map((row) => {
      let details = {};
      try {
        const parsed = JSON.parse(String(row.notes ?? "{}"));
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) details = parsed;
      } catch {
      }
      const field = (key) => typeof details[key] === "string" ? details[key] : "";
      return {
        id: toNumber(row.id) ?? 0,
        patientId: row.patient_id ? toNumber(row.patient_id) : null,
        patientName: row.patient_name ?? "",
        phone: row.patient_phone ?? "",
        doctor: field("doctor") || row.doctor_name || "",
        date: row.appointment_date ?? "",
        time: row.appointment_time ?? "",
        reason: field("reason") || row.chief_complaint || "",
        status: row.status === "confirmed" ? "confirmed" : row.status === "cancelled" ? "cancelled" : "pending",
        chamber: field("chamber"),
        appointmentType: field("booking_type") === "admitted" ? "admitted" : "chamber",
        hospitalName: field("hospital_name"),
        bedWardNumber: field("bed_ward_number"),
        admissionReason: field("admission_reason"),
        referringDoctor: field("referring_doctor")
      };
    });
  },
  /** Get all appointments */
  async getAll(params) {
    const result = await get("/appointments/list.php", {
      limit: params == null ? void 0 : params.limit,
      date: params == null ? void 0 : params.date,
      status: params == null ? void 0 : params.status,
      doctor_id: params == null ? void 0 : params.doctorId
    });
    return mapListFromApi(result.items, appointmentMapping, appointmentTransforms);
  },
  /** Get appointments for a specific patient */
  async getByPatient(patientId) {
    const result = await get("/appointments/list.php", { patient_id: String(patientId) });
    return mapListFromApi(result.items, appointmentMapping, appointmentTransforms);
  },
  /** Get a single appointment by ID */
  async getById(id) {
    const result = await get("/appointments/get.php", { id: String(id) });
    const appointment = mapFromApi(result, appointmentMapping, appointmentTransforms);
    if (!appointment) {
      throw new Error("The appointment could not be loaded after creation.");
    }
    return appointment;
  },
  /** Create a new appointment — PHP reads snake_case */
  async create(data) {
    const payload = {
      patient_id: data.patientId ?? null,
      patient_name: data.patientName ?? null,
      patient_phone: data.patientPhone ?? null,
      doctor_id: data.doctorId ?? null,
      doctor_profile_id: data.doctorProfileId ?? null,
      appointment_date: data.appointmentDate,
      appointment_time: data.appointmentTime ?? null,
      type: data.type ?? "regular",
      status: data.status ?? "scheduled",
      chief_complaint: data.chiefComplaint ?? null,
      notes: data.notes ?? null,
      idempotency_key: data.idempotencyKey ?? null
    };
    const result = await post("/appointments/create.php", payload);
    const appointmentId = toNumber((result == null ? void 0 : result.id) ?? (result == null ? void 0 : result.appointment_id));
    const serialNumber = toNumber(result == null ? void 0 : result.serial_number);
    if (!appointmentId || appointmentId < 1 || !serialNumber || serialNumber < 1) {
      throw new Error("The appointment service returned an invalid appointment ID or serial number.");
    }
    const appointment = await this.getById(appointmentId);
    if (appointment.id !== appointmentId || appointment.serialNumber !== serialNumber) {
      throw new Error("The appointment details returned by the server do not match the creation response.");
    }
    return appointment;
  },
  /** Update an existing appointment — PHP reads snake_case */
  async update(data) {
    const payload = { id: data.id };
    if (data.patientId !== void 0) payload.patient_id = data.patientId;
    if (data.patientName !== void 0) payload.patient_name = data.patientName;
    if (data.patientPhone !== void 0) payload.patient_phone = data.patientPhone;
    if (data.doctorId !== void 0) payload.doctor_id = data.doctorId;
    if (data.appointmentDate !== void 0) payload.appointment_date = data.appointmentDate;
    if (data.appointmentTime !== void 0) payload.appointment_time = data.appointmentTime;
    if (data.type !== void 0) payload.type = data.type;
    if (data.status !== void 0) payload.status = data.status;
    if (data.chiefComplaint !== void 0) payload.chief_complaint = data.chiefComplaint;
    if (data.notes !== void 0) payload.notes = data.notes;
    await post("/appointments/update.php", payload);
  },
  /** Delete an appointment */
  async delete(id) {
    await del("/appointments/delete.php", { id });
  },
  /** Search appointments */
  async search(query) {
    const result = await get("/appointments/list.php", { search: query });
    return mapListFromApi(result.items, appointmentMapping, appointmentTransforms);
  }
};
export {
  appointmentService as a,
  mapListFromApi as b,
  mapFromApi as m,
  parseJsonArray as p,
  toNumber as t,
  useMutation as u
};
