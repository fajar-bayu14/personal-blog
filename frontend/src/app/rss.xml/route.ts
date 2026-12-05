import { getPosts, getSiteSettings } from "@/lib/api";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [postsRes, settingsRes] = await Promise.all([
    getPosts({ page: 1, per_page: 20 }),
    getSiteSettings(),
  ]);

  const siteName = settingsRes.data?.site_name || "EAST BLOG'S";
  const siteDesc =
    settingsRes.data?.site_description ||
    "Personal Tech Blog & Headless CMS";
  const posts = postsRes.data ?? [];

  const itemsXml = posts
    .map(
      (post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${baseUrl}/blog/${escapeXml(post.slug)}</link>
      <guid>${baseUrl}/blog/${escapeXml(post.slug)}</guid>
      <description>${escapeXml(post.excerpt ?? "")}</description>
      <pubDate>${new Date(post.published_at || post.created_at || new Date().toISOString()).toUTCString()}</pubDate>
    </item>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${baseUrl}</link>
    <description>${escapeXml(siteDesc)}</description>
    <language>id</language>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
