import { g as get, p as post, a_ as del } from "./index-BoaG1ZHW.js";
const investigationService = {
  async getBillingByPatient(patientId) {
    const result = await get("/investigations/billing-list.php", { patient_id: patientId });
    return result.items ?? [];
  },
  async getBillingDetails(investigationId) {
    return get("/investigations/billing-details.php", { investigation_id: String(investigationId) });
  },
  async createInvoice(data) {
    return post("/investigations/create-invoice.php", {
      patient_id: data.patientId,
      investigation_ids: data.investigationIds,
      discount: data.discount ?? 0,
      tax: data.tax ?? 0,
      idempotency_key: data.idempotencyKey
    });
  },
  async collectPayment(data) {
    return post("/investigations/collect.php", {
      invoice_id: data.invoiceId,
      patient_id: data.patientId,
      amount: data.amount,
      payment_method: data.paymentMethod,
      transaction_reference: data.transactionReference,
      idempotency_key: data.idempotencyKey
    });
  },
  /** Get all investigations for a patient */
  async getByPatient(patientId) {
    const result = await get("/investigations/list.php", { patient_id: patientId });
    return result.items ?? [];
  },
  /** Get a single investigation by ID */
  async getById(id) {
    try {
      return await get("/investigations/get.php", { id: String(id) });
    } catch {
      return null;
    }
  },
  /** Create a new investigation order */
  async create(data) {
    return post("/investigations/create.php", {
      patient_id: data.patientId,
      test_id: data.testId,
      test_name: data.testName,
      test_category: data.testCategory,
      ordered_by: data.orderedBy,
      ordered_date: data.orderedDate,
      notes: data.notes,
      appointment_id: data.appointmentId,
      admission_id: data.admissionId,
      encounter_id: data.encounterId,
      source_type: data.sourceType ?? "opd",
      priority: data.priority ?? "routine",
      price_snapshot: data.priceSnapshot,
      idempotency_key: data.idempotencyKey
    });
  },
  /** Update investigation results */
  async updateResult(id, result, resultDate) {
    return post("/investigations/update-result.php", {
      id,
      result,
      result_date: resultDate
    });
  },
  /** Update investigation status */
  async updateStatus(id, status) {
    await post("/investigations/update-status.php", { id, status });
  },
  /** Delete an investigation */
  async delete(id) {
    await del("/investigations/delete.php", { id });
  },
  async getCatalogue() {
    const result = await get("/investigations/catalog.php");
    return result.items ?? [];
  },
  async action(id, action, data = {}) {
    return post("/investigations/action.php", { id, action, ...data });
  },
  /** Search investigations */
  async search(query) {
    const result = await get("/investigations/list.php", { search: query });
    return result.items ?? [];
  }
};
export {
  investigationService as i
};
