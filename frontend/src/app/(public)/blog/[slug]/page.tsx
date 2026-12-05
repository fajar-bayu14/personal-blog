import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Calendar, Clock, ArrowLeft } from "lucide-react";
import { getPostBySlug } from "@/lib/api";
import { Badge } from "@/components/public/nb-ui";
import { MarkdownRenderer } from "@/components/public/markdown-renderer";
import { TableOfContents } from "@/components/public/table-of-contents";
import { ReadingProgressBar } from "@/components/public/reading-progress";
import { extractHeadings } from "@/lib/toc";
import {
  RelatedPosts,
  RelatedPostsSkeleton,
} from "@/components/public/related-posts";
import { ViewCounter } from "@/components/public/view-counter";
import { LikeButton } from "@/components/public/like-button";
import { CommentsSection } from "@/components/public/comments-section";
import { FeaturedImage } from "@/components/public/featured-image";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getPostBySlug(slug);
  const post = res.data;

  if (!post) {
    return { title: "Article" };
  }

  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.excerpt || undefined,
    alternates: post.canonical_url
      ? { canonical: post.canonical_url }
      : undefined,
    robots: post.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt || undefined,
      type: "article",
      publishedTime: post.published_at || undefined,
      images: post.og_image_url ? [post.og_image_url] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getPostBySlug(slug);

  if (!res.ok && !res.offline) {
    notFound();
  }

  const post = res.data;

  if (!post) {
    return (
      <div className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-8 shadow-[6px_6px_0_var(--nb-shadow)]">
        <Badge variant="orange" className="mb-3">
          Backend Port 8080 Offline
        </Badge>
        <h1 className="font-display text-2xl font-bold mb-2">
          Artikel Tidak Dapat Dimuat
        </h1>
        <p className="text-[var(--nb-ink-sec)] mb-6">
          Server backend di port 8080 belum aktif. Jalankan backend untuk memuat artikel{" "}
          <code className="font-mono">{slug}</code>.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display font-bold underline"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const headings = extractHeadings(post.content_md ?? "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: post.author
      ? { "@type": "Person", name: post.author.name }
      : undefined,
  };

  return (
    <article>
      <ReadingProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase hover:bg-[var(--nb-yellow)] hover:text-black px-2 py-1 border-2 border-transparent hover:border-[var(--nb-border)]"
        >
          <ArrowLeft className="h-4 w-4" /> All Articles
        </Link>
      </div>

      {/* Article Header */}
      <header className="mb-10 border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[6px_6px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)]">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {post.category && (
            <Link href={`/category/${post.category.slug}`}>
              <Badge variant="yellow">{post.category.name}</Badge>
            </Link>
          )}
          {post.tags?.map((tag) => (
            <Link key={tag.id} href={`/tag/${tag.slug}`}>
              <Badge variant="outline">#{tag.name}</Badge>
            </Link>
          ))}
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
          {post.title}
        </h1>

        <p className="mt-4 text-lg text-[var(--nb-ink-sec)] leading-relaxed">
          {post.excerpt}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-5 border-t-[3px] border-[var(--nb-border)] pt-4 text-sm text-[var(--nb-ink-sec)]">
          {post.published_at && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs">
              <Calendar className="h-4 w-4" />
              {new Date(post.published_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 font-mono text-xs">
            <Clock className="h-4 w-4" />
            {post.reading_time_min} min read
          </span>
          <ViewCounter slug={post.slug} initialViews={post.views_count} />
          <LikeButton
            slug={post.slug}
            initialLikes={post.likes_count ?? 0}
          />
        </div>
      </header>

      {post.featured_media && (
        <div className="mb-8 border-4 border-[var(--nb-border)] shadow-[6px_6px_0_var(--nb-shadow)]">
          <FeaturedImage media={post.featured_media} priority />
        </div>
      )}

      {/* Content + Sticky TOC */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-10">
        <div className="min-w-0 flex-1">
          <TableOfContents headings={headings} />
          <MarkdownRenderer content={post.content_md ?? ""} />
        </div>
      </div>

      <CommentsSection slug={post.slug} />

      {/* Non-blocking Related Posts */}
      <Suspense fallback={<RelatedPostsSkeleton />}>
        <RelatedPosts slug={post.slug} />
      </Suspense>
    </article>
  );
}
