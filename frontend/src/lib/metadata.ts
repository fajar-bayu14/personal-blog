import type { Metadata } from "next";
import type { Post, SiteSettings } from "@/types/api";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const FALLBACK_NAME = "EAST BLOG'S";
const FALLBACK_DESCRIPTION =
  "Catatan teknis, arsitektur web, dan pemikiran seputar software engineering.";

export function absoluteUrl(value?: string | null): string | undefined {
  const path = value?.trim();

  if (!path) {
    return undefined;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${SITE_URL}/${path.replace(/^\/+/, "")}`;
}

export function siteName(settings?: SiteSettings | null): string {
  return settings?.site_name?.trim() || FALLBACK_NAME;
}

export function siteDescription(settings?: SiteSettings | null): string {
  return (
    settings?.site_description?.trim() ||
    settings?.site_tagline?.trim() ||
    FALLBACK_DESCRIPTION
  );
}

export function articleImage(
  post: Post,
  settings?: SiteSettings | null,
): string | undefined {
  return (
    absoluteUrl(post.og_image_url) ??
    absoluteUrl(post.featured_media?.url_path) ??
    absoluteUrl(settings?.default_og_image)
  );
}

function socialMetadata(
  title: string,
  description: string,
  image?: string,
): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title,
      description,
      locale: "id_ID",
      ...(image ? { images: [{ url: image, alt: title }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function buildHomeMetadata(
  settings?: SiteSettings | null,
): Metadata {
  const title = siteName(settings);
  const description = siteDescription(settings);
  const image = absoluteUrl(settings?.default_og_image);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `${SITE_URL}/` },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/`,
      title,
      description,
      siteName: title,
      locale: "id_ID",
      ...(image ? { images: [{ url: image, alt: title }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function buildArticleMetadata(
  post: Post,
  settings?: SiteSettings | null,
): Metadata {
  const title = post.meta_title?.trim() || post.title;
  const description =
    post.meta_description?.trim() || post.excerpt?.trim() || undefined;
  const canonical =
    absoluteUrl(post.canonical_url) ?? `${SITE_URL}/blog/${post.slug}`;
  const image = articleImage(post, settings);

  return {
    title,
    description,
    alternates: { canonical },
    robots: post.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url: canonical,
      title,
      description,
      siteName: siteName(settings),
      locale: "id_ID",
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined,
      section: post.category?.name,
      ...(image ? { images: [{ url: image, alt: post.title }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function buildArchiveMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const canonical = `${SITE_URL}${path}`;
  const social = socialMetadata(title, description);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      ...social.openGraph,
    },
    twitter: social.twitter,
  };
}

export function buildArticleJsonLd(
  post: Post,
  settings?: SiteSettings | null,
): Record<string, unknown> {
  const url =
    absoluteUrl(post.canonical_url) ?? `${SITE_URL}/blog/${post.slug}`;
  const image = articleImage(post, settings);
  const authorName = post.author?.name || settings?.author_name?.trim();
  const publisherName = siteName(settings);
  const publisherImage = absoluteUrl(settings?.default_og_image);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description:
      post.meta_description?.trim() || post.excerpt?.trim() || undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || undefined,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(image ? { image: [image] } : {}),
    ...(authorName
      ? { author: { "@type": "Person", name: authorName } }
      : {}),
    publisher: {
      "@type": "Organization",
      name: publisherName,
      url: `${SITE_URL}/`,
      ...(publisherImage
        ? { logo: { "@type": "ImageObject", url: publisherImage } }
        : {}),
    },
  };
}

export function buildHomeJsonLd(
  settings?: SiteSettings | null,
): Record<string, unknown> {
  const name = siteName(settings);
  const description = siteDescription(settings);
  const image = absoluteUrl(settings?.default_og_image);
  const organizationId = `${SITE_URL}/#organization`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name,
        description,
        inLanguage: "id-ID",
        publisher: { "@id": organizationId },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": organizationId,
        name,
        url: `${SITE_URL}/`,
        description,
        ...(image
          ? { logo: { "@type": "ImageObject", url: image } }
          : {}),
      },
    ],
  };
}
