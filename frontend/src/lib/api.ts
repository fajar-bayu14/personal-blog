import type {
  ApiMeta,
  Category,
  Post,
  SiteSettings,
  SitemapEntry,
  Tag,
} from "@/types/api";

export const BACKEND_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8080";

export interface FetchResult<T> {
  ok: boolean;
  offline: boolean;
  status: number;
  message: string;
  data: T | null;
  meta?: ApiMeta;
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } }
): Promise<FetchResult<T>> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BACKEND_URL}/api/v1${normalizedPath}`;

  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });

    const json = await res.json().catch(() => null);

    if (!res.ok || !json?.success) {
      return {
        ok: false,
        offline: false,
        status: res.status,
        message: json?.message || `Request failed with status ${res.status}`,
        data: null,
      };
    }

    return {
      ok: true,
      offline: false,
      status: res.status,
      message: json.message || "OK",
      data: json.data as T,
      meta: json.meta,
    };
  } catch {
    // Backend on port 8080 is offline or unreachable; return graceful offline state
    return {
      ok: false,
      offline: true,
      status: 503,
      message: `Backend API at ${BACKEND_URL} is unreachable.`,
      data: null,
    };
  }
}

export interface PostsQuery {
  page?: number;
  per_page?: number;
  category?: string;
  tag?: string;
  featured?: boolean;
  q?: string;
}

export async function getPosts(query: PostsQuery = {}) {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.per_page) params.set("per_page", String(query.per_page));
  if (query.category) params.set("category", query.category);
  if (query.tag) params.set("tag", query.tag);
  if (query.featured !== undefined) params.set("featured", String(query.featured));
  if (query.q) params.set("q", query.q);

  const qs = params.toString();
  return apiFetch<Post[]>(`/posts${qs ? `?${qs}` : ""}`, {
    next: { revalidate: 60, tags: ["posts"] },
  });
}

export async function getPostBySlug(slug: string) {
  return apiFetch<Post>(`/posts/${encodeURIComponent(slug)}`, {
    next: { revalidate: 60, tags: ["posts", `post:${slug}`] },
  });
}

export async function getRelatedPosts(slug: string) {
  return apiFetch<Post[]>(`/posts/${encodeURIComponent(slug)}/related`, {
    next: { revalidate: 120, tags: ["posts", `post:${slug}`] },
  });
}

export async function getCategories() {
  return apiFetch<Category[]>("/categories", {
    next: { revalidate: 300, tags: ["categories"] },
  });
}

export async function getTags() {
  return apiFetch<Tag[]>("/tags", {
    next: { revalidate: 300, tags: ["tags"] },
  });
}

export async function getSiteSettings() {
  return apiFetch<SiteSettings>("/settings", {
    next: { revalidate: 300, tags: ["settings"] },
  });
}

export async function getSitemapData() {
  return apiFetch<SitemapEntry[]>("/sitemap-data", {
    next: { revalidate: 300, tags: ["posts"] },
  });
}
