/**
 * Kiểu dữ liệu Supabase, viết tay theo supabase/migrations.
 * Khi đã có project Supabase, có thể sinh lại tự động:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = "admin" | "editor";
export type CategoryType = "style" | "space" | "building";
export type ProjectStatus = "draft" | "published" | "archived";
export type ImageKind = "gallery" | "before" | "after" | "floorplan";
export type CommentStatus = "pending" | "approved" | "spam";
export type LeadStatus = "new" | "contacted" | "quoted" | "won" | "lost";
export type SyncJobStatus = "pending" | "processing" | "done" | "failed";

type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Profile = {
  id: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  type: CategoryType;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  created_at: string;
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content_json: Json | null;
  cover_image_id: string | null;
  location: string | null;
  area_m2: number | null;
  budget_range: string | null;
  budget_million: number | null;
  year: number | null;
  building_type: string | null;
  client_brief: string | null;
  solution: string | null;
  materials: string[];
  color_palette: string[];
  video_url: string | null;
  tour360_url: string | null;
  status: ProjectStatus;
  is_featured: boolean;
  published_at: string | null;
  view_count: number;
  like_count: number;
  save_count: number;
  seo_title: string | null;
  seo_description: string | null;
  architect: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectCategory = {
  project_id: string;
  category_id: string;
};

export type ProjectImage = {
  id: string;
  project_id: string;
  storage_path: string;
  alt: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  blurhash: string | null;
  sort_order: number;
  kind: ImageKind;
  original_path: string | null;
  original_name: string | null;
  drive_file_id: string | null;
  created_at: string;
};

export type ImageHotspot = {
  id: string;
  image_id: string;
  x_percent: number;
  y_percent: number;
  label: string;
  description: string | null;
  product_url: string | null;
  created_at: string;
};

export type Comment = {
  id: string;
  project_id: string;
  parent_id: string | null;
  author_name: string;
  author_email: string | null;
  content: string;
  rating: number | null;
  status: CommentStatus;
  is_admin_reply: boolean;
  created_at: string;
};

export type Lead = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  message: string | null;
  project_id: string | null;
  ideabook_json: Json | null;
  budget_range: string | null;
  area_m2: number | null;
  source: string | null;
  status: LeadStatus;
  note: string | null;
  consent: boolean;
  notified_email: boolean;
  notified_telegram: boolean;
  created_at: string;
  updated_at: string;
};

export type SiteSetting = {
  key: string;
  value_json: Json;
  is_public: boolean;
  updated_at: string;
};

export type ActivityLog = {
  id: number;
  user_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  created_at: string;
};

export type ProjectViewStat = {
  project_id: string;
  day: string;
  views: number;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content_json: Json | null;
  cover_path: string | null;
  cover_alt: string | null;
  status: ProjectStatus;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type GoogleConnection = {
  id: number;
  account_email: string | null;
  refresh_token_enc: string | null;
  scopes: string | null;
  root_folder_id: string | null;
  images_folder_id: string | null;
  backup_folder_id: string | null;
  spreadsheet_id: string | null;
  sheet_ids: Json;
  project_folders: Json;
  last_sync_at: string | null;
  last_backup_at: string | null;
  connected_at: string | null;
  updated_at: string;
};

export type SyncJob = {
  id: number;
  type: string;
  payload: Json;
  status: SyncJobStatus;
  attempts: number;
  last_error: string | null;
  run_after: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, "id">;
      categories: Table<Category, "name" | "slug" | "type">;
      projects: Table<Project, "title" | "slug">;
      project_categories: Table<ProjectCategory, "project_id" | "category_id">;
      project_images: Table<ProjectImage, "project_id" | "storage_path">;
      image_hotspots: Table<ImageHotspot, "image_id" | "x_percent" | "y_percent" | "label">;
      comments: Table<Comment, "project_id" | "author_name" | "content">;
      leads: Table<Lead, "full_name" | "phone">;
      site_settings: Table<SiteSetting, "key" | "value_json">;
      activity_logs: Table<ActivityLog, "action" | "entity">;
      sync_jobs: Table<SyncJob, "type">;
      project_view_stats: Table<ProjectViewStat, "project_id" | "day">;
      google_connection: Table<GoogleConnection, "id">;
      posts: Table<Post, "title" | "slug">;
    };
    Views: { [_ in never]: never };
    Functions: {
      current_user_role: { Args: never; Returns: UserRole | null };
      is_staff: { Args: never; Returns: boolean };
      is_admin: { Args: never; Returns: boolean };
      login_failures: {
        Args: { p_email: string; p_ip: string; p_window?: string };
        Returns: { by_email_ip: number; by_ip: number; retry_after: string | null }[];
      };
      increment_project_view: { Args: { p_project_id: string }; Returns: undefined };
      change_project_like: { Args: { p_project_id: string; p_delta: number }; Returns: number | null };
      change_project_save: { Args: { p_project_id: string; p_delta: number }; Returns: number | null };
      storage_usage: { Args: never; Returns: { bucket_id: string; files: number; bytes: number }[] };
      orphan_storage_objects: { Args: never; Returns: { name: string; bytes: number; created_at: string }[] };
      search_projects: {
        Args: {
          p_q?: string | null;
          p_styles?: string[] | null;
          p_space?: string | null;
          p_building?: string | null;
          p_area_min?: number | null;
          p_area_max?: number | null;
          p_budget_min?: number | null;
          p_budget_max?: number | null;
          p_year?: number | null;
        };
        Returns: Project[];
      };
      rate_limit_take: { Args: { p_key: string; p_limit: number; p_window: string }; Returns: boolean };
      google_connection_status: {
        Args: never;
        Returns: {
          connected: boolean;
          account_email: string | null;
          root_folder_id: string | null;
          spreadsheet_id: string | null;
          last_sync_at: string | null;
          last_backup_at: string | null;
          connected_at: string | null;
        }[];
      };
      free_tier_usage: { Args: never; Returns: { db_bytes: number; storage_bytes: number; storage_files: number }[] };
      claim_sync_jobs: { Args: { p_limit?: number }; Returns: SyncJob[] };
      requeue_stuck_sync_jobs: { Args: never; Returns: number };
      enqueue_sync: { Args: { p_type: string; p_payload: Json }; Returns: undefined };
      record_login_attempt: { Args: { p_email: string; p_ip: string; p_success: boolean }; Returns: undefined };
    };
    Enums: {
      user_role: UserRole;
      category_type: CategoryType;
      project_status: ProjectStatus;
      image_kind: ImageKind;
      comment_status: CommentStatus;
      lead_status: LeadStatus;
      sync_job_status: SyncJobStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
