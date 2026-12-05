export interface ApiMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface User {
  id: number;
  name: string;
  email: string;
  bio?: string | null;
  avatar_url?: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  posts_count?: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  posts_count?: number;
}

export interface Media {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  width: number;
  height: number;
  url_path: string;
  alt_text?: string | null;
  created_at: string;
}

export type PostStatus = "draft" | "published" | "scheduled";

export interface Post {
  id: number;
  author_id?: number | null;
  category_id?: number | null;
  featured_media_id?: number | null;
  title: string;
  slug: string;
  excerpt?: string | null;
  content_md?: string | null;
  status?: PostStatus;
  is_featured: boolean;
  reading_time_min: number;
  views_count: number;
  likes_count?: number;
  comments_count?: number;
  meta_title?: string | null;
  meta_description?: string | null;
  canonical_url?: string | null;
  og_image_url?: string | null;
  noindex?: boolean;
  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  author?: Pick<User, "id" | "name" | "bio" | "avatar_url">;
  category?: Category | null;
  tags?: Tag[];
  featured_media?: Media | null;
}

export type CommentStatus = "pending" | "approved" | "spam";

export interface Comment {
  id: number;
  author_name: string;
  content: string;
  created_at?: string | null;
}

export interface AdminComment extends Comment {
  post_id: number;
  author_email?: string | null;
  status: CommentStatus;
  approved_at?: string | null;
  post?: Pick<Post, "id" | "title" | "slug"> | null;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  site_description: string;
  default_og_image?: string | null;
  author_name?: string;
  author_bio?: string;
  author_avatar?: string | null;
  author_email?: string | null;
  author_contact?: string | null;
  social_github?: string | null;
  social_twitter?: string | null;
  social_linkedin?: string | null;
}

export interface SitemapEntry {
  slug: string;
  updated_at: string;
  title?: string;
  excerpt?: string;
  published_at?: string;
}

export interface AdminStats {
  total_posts: number;
  published_posts: number;
  draft_posts: number;
  scheduled_posts: number;
  total_views: number;
  total_categories: number;
  total_tags: number;
  total_media: number;
  recent_posts?: Post[];
}

export interface AuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user?: User;
}
