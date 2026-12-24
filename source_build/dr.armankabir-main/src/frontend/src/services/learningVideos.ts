import { del, get, post } from "@/lib/apiClient";

export interface LearningVideo {
  id: number;
  title: string;
  description: string;
  category: string;
  thumbnail_url: string | null;
  duration_seconds: number;
  access_type: "free" | "paid";
  price: number;
  currency: string;
  grant_type?: "purchase" | "classroom_enrollment" | "admin";
  seconds_watched?: number;
  completed_at?: string | null;
  last_accessed_at?: string | null;
}

export interface AdminLearningVideo extends LearningVideo {
  youtube_video_id: string;
  youtube_url: string;
  is_published: boolean | number;
}

export interface LearningVideoInput {
  title: string;
  description: string;
  category: string;
  youtube_url: string;
  thumbnail_url: string;
  duration_seconds: number;
  access_type: "free" | "paid";
  price: number;
  currency: string;
  is_published: boolean;
}

export interface LearningVideoPlayback {
  id: number;
  title: string;
  description: string;
  youtube_video_id: string;
  thumbnail_url: string | null;
  duration_seconds: number;
}

export interface LearningVideoCatalog {
  videos: LearningVideo[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  categories: string[];
}

export interface MedicalRecommendation {
  id: number;
  video_id: number;
  patient_id: number;
  personal_message: string;
  advice_override: string | null;
  follow_up_date: string | null;
  priority: "low" | "normal" | "high" | "urgent";
  status: "draft" | "published" | "withdrawn";
  recommended_at: string | null;
  title: string;
  description: string;
  category: string;
  thumbnail_url: string | null;
  doctor_name?: string;
  acknowledged?: number;
  is_read?: number;
  is_bookmarked?: number;
}

export interface MedicalVideoDetail {
  recommendation: Record<string, unknown> & {
    id: number;
    video_id: number;
    title: string;
    description: string;
    detailed_description: string | null;
    youtube_video_id: string;
    doctor_name: string;
  };
  advice: Array<{ advice_title: string | null; advice_content: string }>;
  instructions: Array<{ instruction_title: string | null; instruction_content: string; is_important: number; timing: string | null }>;
  article: { title: string; summary: string | null; content_html: string; author: string | null; source_name: string | null; source_url: string | null; featured_image_path: string | null } | null;
  resources: Array<{ id: number; resource_type: string; title: string | null; storage_path: string; download_url?: string; mime_type: string | null; caption: string | null; alt_text: string | null }>;
  patient_instructions: Array<{ instruction_title: string | null; instruction_content: string; is_important: number; timing: string | null }>;
}

export const learningVideoService = {
  async list(search = "", category = "", page = 1, limit = 12): Promise<LearningVideoCatalog> {
    return get<LearningVideoCatalog>("/learning-videos/list.php", {
      search,
      category,
      page,
      limit,
    });
  },

  async getPlayback(id: number): Promise<LearningVideoPlayback> {
    const result = await get<{ video: LearningVideoPlayback }>(
      "/learning-videos/access.php",
      { id },
    );
    return result.video;
  },

  async myVideos(): Promise<LearningVideo[]> {
    const result = await get<{ videos: LearningVideo[] }>(
      "/learning-videos/my-videos.php",
    );
    return result.videos;
  },

  async adminList(): Promise<AdminLearningVideo[]> {
    const result = await get<{ videos: AdminLearningVideo[] }>(
      "/learning-videos/admin-list.php",
    );
    return result.videos;
  },

  async save(video: LearningVideoInput & { id?: number }): Promise<number> {
    const result = await post<{ id: number }>(
      "/learning-videos/save.php",
      video,
    );
    return result.id;
  },

  async remove(id: number): Promise<void> {
    await post("/learning-videos/delete.php", { id });
  },

  async doctorVideos(search = "", category = "", page = 1): Promise<{ videos: AdminLearningVideo[]; pagination: { page: number; limit: number; total: number } }> {
    return get(`/learning-videos/doctor-list.php`, { search, category, page, limit: 12 });
  },

  async saveRecommendation(payload: {
    id?: number;
    video_id: number;
    patient_id: number;
    personal_message: string;
    advice_override?: string;
    follow_up_date?: string;
    priority: "low" | "normal" | "high" | "urgent";
    status: "draft" | "published" | "withdrawn";
    instructions?: unknown[];
  }): Promise<number> {
    const result = await post<{ id: number }>("/learning-videos/recommendation-save.php", payload);
    return result.id;
  },

  async patientRecommendations(): Promise<MedicalRecommendation[]> {
    const result = await get<{ recommendations: MedicalRecommendation[] }>("/learning-videos/patient-list.php");
    return result.recommendations;
  },

  async recommendationDetail(id: number): Promise<MedicalVideoDetail> {
    return get<MedicalVideoDetail>(`/learning-videos/recommendation-detail.php`, { id });
  },

  async recordActivity(recommendationId: number, eventType: "read" | "acknowledged" | "bookmarked" | "unbookmarked"): Promise<void> {
    await post("/learning-videos/activity.php", { recommendation_id: recommendationId, event_type: eventType });
  },

  async saveArticle(payload: {
    video_id: number;
    title: string;
    summary?: string;
    content_html: string;
    author?: string;
    source_name?: string;
    source_url?: string;
    featured_image_path?: string;
    status: "draft" | "published" | "archived";
  }): Promise<void> {
    await post("/learning-videos/article-save.php", payload);
  },
};
