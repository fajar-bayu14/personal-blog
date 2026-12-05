"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Flame, Clock } from "lucide-react";
import type { Category, Post } from "@/types/api";
import { ArticleCard } from "@/components/public/article-card";
import { Badge, Button, Card } from "@/components/public/nb-ui";

export function HomepageFeed({
  posts,
  categories,
  showFeaturedSplit = true,
}: {
  posts: Post[];
  categories: Category[];
  showFeaturedSplit?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<"latest" | "popular">("latest");

  const mostViewedPosts = React.useMemo(() => {
    return [...posts]
      .sort((a, b) => (b.views_count ?? 0) - (a.views_count ?? 0))
      .slice(0, 4);
  }, [posts]);

  const featuredPost = React.useMemo(() => {
    if (!showFeaturedSplit || posts.length === 0) return undefined;
    return posts.find((p) => p.is_featured) ?? posts[0];
  }, [posts, showFeaturedSplit]);

  const filteredPosts = React.useMemo(() => {
    const base =
      selectedCategory === "all"
        ? posts
        : posts.filter(
            (p) =>
              p.category?.slug === selectedCategory ||
              String(p.category_id) === selectedCategory
          );

    const withoutFeatured =
      selectedCategory === "all" && featuredPost
        ? base.filter((p) => p.id !== featuredPost.id)
        : base;

    return [...withoutFeatured].sort((a, b) => {
      if (sortBy === "popular") {
        return (b.views_count ?? 0) - (a.views_count ?? 0);
      }
      const dateA = new Date(a.published_at || a.created_at || 0).getTime();
      const dateB = new Date(b.published_at || b.created_at || 0).getTime();
      return dateB - dateA;
    });
  }, [posts, selectedCategory, sortBy, featuredPost]);

  return (
    <div className="space-y-10">
      {/* Category Filter & Sort Bar */}
      <section className="flex flex-col gap-4 border-y-[3px] border-[var(--nb-border)] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={selectedCategory === "all" ? "accent" : "outline"}
            onClick={() => setSelectedCategory("all")}
          >
            All ({posts.length})
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              size="sm"
              variant={selectedCategory === cat.slug ? "accent" : "outline"}
              onClick={() => setSelectedCategory(cat.slug)}
            >
              {cat.name}
              {typeof cat.posts_count === "number" ? ` (${cat.posts_count})` : ""}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            variant={sortBy === "latest" ? "default" : "outline"}
            onClick={() => setSortBy("latest")}
          >
            <Clock className="h-3.5 w-3.5" />
            Terbaru
          </Button>
          <Button
            type="button"
            size="sm"
            variant={sortBy === "popular" ? "default" : "outline"}
            onClick={() => setSortBy("popular")}
          >
            <Flame className="h-3.5 w-3.5" />
            Terpopuler
          </Button>
        </div>
      </section>

      {/* Editorial Split: Featured (2/3) + Most Viewed (1/3) */}
      {showFeaturedSplit && selectedCategory === "all" && featuredPost && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="yellow">Featured Article</Badge>
            </div>
            <div className="flex-1">
              <ArticleCard post={featuredPost} featured />
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col">
            <div className="mb-3 flex items-center gap-2">
              <Badge variant="blue">Most Viewed</Badge>
            </div>
            <div className="flex-1 border-[3px] sm:border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 shadow-[4px_4px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)]">
              <ol className="divide-y-2 divide-[var(--nb-border)]">
                {mostViewedPosts.map((post, idx) => (
                  <li key={post.id} className="py-3.5 first:pt-0 last:pb-0">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group flex items-start gap-3"
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border-2 border-[var(--nb-border)] bg-[var(--nb-yellow)] font-mono text-xs font-bold text-black">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-sm sm:text-base font-bold leading-snug group-hover:underline">
                          {post.title}
                        </h3>
                        <div className="mt-1.5 flex items-center gap-3 font-mono text-xs text-[var(--nb-ink-sec)]">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" />
                            {(post.views_count ?? 0).toLocaleString("id-ID")}
                          </span>
                          {post.category && (
                            <span className="uppercase">{post.category.name}</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </section>
      )}

      {/* Article Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase">
            {selectedCategory === "all"
              ? "Latest Articles"
              : `Category: ${selectedCategory}`}
          </h2>
          <span className="font-mono text-xs font-bold text-[var(--nb-ink-sec)]">
            {filteredPosts.length} artikel
          </span>
        </div>

        {filteredPosts.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="font-display text-lg font-bold">
              Belum ada artikel pada kategori ini.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
