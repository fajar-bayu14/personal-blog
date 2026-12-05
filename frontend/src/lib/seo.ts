const FALLBACK_SITE_URL = "http://localhost:3000";

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function truncateAtWord(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();

  if (clean.length <= max) {
    return clean;
  }

  const cut = clean.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(" ");
  const result = lastSpace > 0 ? cut.slice(0, lastSpace) : clean.slice(0, max);

  return result.trim().replace(/[,:;.\-–—]+$/g, "");
}

export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/^\s{0,3}([-*+]|\d+\.)\s+/gm, "")
    .replace(/^\s*([-*_])\1{2,}\s*$/gm, " ")
    .replace(/^\s*\|.*\|\s*$/gm, (line) => line.replace(/\|/g, " "))
    .replace(/(\*\*|__|\*|_|~~)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildMetaTitle(title: string): string {
  return truncateAtWord(title.trim(), 60);
}

export function buildMetaDescription(excerpt: string, content: string): string {
  const source = excerpt.trim() || content;
  return truncateAtWord(stripMarkdown(source), 160);
}

export function buildCanonicalUrl(siteUrl: string, slug: string): string {
  const base = (siteUrl.trim() || FALLBACK_SITE_URL).replace(/\/+$/g, "");

  return slug ? `${base}/blog/${slug}` : base;
}

export function firstMarkdownImage(markdown: string): string | null {
  const match = markdown.match(/!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/);

  return match?.[1] ?? null;
}

export function isAllowedImageUrl(value: string): boolean {
  const url = value.trim();

  if (url.startsWith("/uploads/")) {
    return true;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeAltText(value: string): string {
  return value.replace(/[\[\]\r\n]/g, " ").replace(/\s+/g, " ").trim();
}
