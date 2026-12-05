import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const res = await getSitemapData();
  const entries = res.data ?? [];

  const postRoutes: MetadataRoute.Sitemap = entries.map((item) => ({
    url: `${baseUrl}/blog/${item.slug}`,
    lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...postRoutes,
  ];
}
