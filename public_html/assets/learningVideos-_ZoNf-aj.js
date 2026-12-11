import { p as post, g as get } from "./index-7BWBG2q1.js";
const learningVideoService = {
  async list() {
    const result = await get(
      "/learning-videos/list.php"
    );
    return result.videos;
  },
  async getPlayback(id) {
    const result = await get(
      "/learning-videos/access.php",
      { id }
    );
    return result.video;
  },
  async myVideos() {
    const result = await get(
      "/learning-videos/my-videos.php"
    );
    return result.videos;
  },
  async adminList() {
    const result = await get(
      "/learning-videos/admin-list.php"
    );
    return result.videos;
  },
  async save(video) {
    const result = await post(
      "/learning-videos/save.php",
      video
    );
    return result.id;
  },
  async remove(id) {
    await post("/learning-videos/delete.php", { id });
  },
  async doctorVideos(search = "", category = "", page = 1) {
    return get(`/learning-videos/doctor-list.php`, { search, category, page, limit: 12 });
  },
  async saveRecommendation(payload) {
    const result = await post("/learning-videos/recommendation-save.php", payload);
    return result.id;
  },
  async patientRecommendations() {
    const result = await get("/learning-videos/patient-list.php");
    return result.recommendations;
  },
  async recommendationDetail(id) {
    return get(`/learning-videos/recommendation-detail.php`, { id });
  },
  async recordActivity(recommendationId, eventType) {
    await post("/learning-videos/activity.php", { recommendation_id: recommendationId, event_type: eventType });
  },
  async saveArticle(payload) {
    await post("/learning-videos/article-save.php", payload);
  }
};
export {
  learningVideoService as l
};
