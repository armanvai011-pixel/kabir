import { h as createLucideIcon, p as post, g as get } from "./index-CSvNBA-O.js";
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
      d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
      key: "ftymec"
    }
  ],
  ["rect", { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" }]
];
const Video = createLucideIcon("video", __iconNode);
const learningVideoService = {
  async list(search = "", category = "", page = 1, limit = 12) {
    return get("/learning-videos/list.php", {
      search,
      category,
      page,
      limit
    });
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
  Video as V,
  learningVideoService as l
};
