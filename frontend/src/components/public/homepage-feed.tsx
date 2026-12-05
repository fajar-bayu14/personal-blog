"use client";

import * as React from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { Eye, Flame, Clock } from "lucide-react";
import type { Category, Post } from "@/types/api";
import { ArticleCard } from "@/components/public/article-card";
import { Badge, Card } from "@/components/public/nb-ui";

gsap.registerPlugin(ScrollTrigger);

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
  const mostViewedRef = React.useRef<HTMLOListElement>(null);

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

  React.useEffect(() => {
    const list = mostViewedRef.current;
    if (!list) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = list.querySelectorAll("[data-most-viewed-item]");
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { x: 14, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: list,
            start: "top 90%",
            once: true,
          },
        }
      );
    });

    return () => {
      mm.revert();
    };
  }, [mostViewedPosts]);

  const filterItems = [
    { key: "all", label: `All (${posts.length})` },
    ...categories.map((cat) => ({
      key: cat.slug,
      label: `${cat.name}${typeof cat.posts_count === "number" ? ` (${cat.posts_count})` : ""}`,
    })),
  ];

  return (
    <div className="space-y-10">
      {/* Category Filter & Sort Bar */}
      <section className="flex flex-col gap-4 border-y-[3px] border-[var(--nb-border)] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filterItems.map((item) => {
            const active = selectedCategory === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedCategory(item.key)}
                className="relative inline-flex h-9 items-center justify-center border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 font-display text-sm font-bold text-[var(--nb-ink)] shadow-[3px_3px_0_var(--nb-shadow)] cursor-pointer transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                {active && (
                  <motion.span
                    layoutId="homepage-category-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[var(--nb-yellow)]"
                  />
                )}
                <span className={`relative z-10 ${active ? "text-black" : ""}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(
            [
              { key: "latest", label: "Terbaru", icon: Clock },
              { key: "popular", label: "Terpopuler", icon: Flame },
            ] as const
          ).map((opt) => {
            const active = sortBy === opt.key;
            const Icon = opt.icon;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className="relative inline-flex h-9 items-center justify-center gap-1.5 border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 font-display text-sm font-bold text-[var(--nb-ink)] shadow-[3px_3px_0_var(--nb-shadow)] cursor-pointer transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                {active && (
                  <motion.span
                    layoutId="homepage-sort-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[var(--nb-black)]"
                  />
                )}
                <Icon className={`relative z-10 h-3.5 w-3.5 ${active ? "text-white" : ""}`} />
                <span className={`relative z-10 ${active ? "text-white" : ""}`}>
                  {opt.label}
                </span>
              </button>
            );
          })}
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
              <ol ref={mostViewedRef} className="divide-y-2 divide-[var(--nb-border)]">
                {mostViewedPosts.map((post, idx) => (
                  <li
                    key={post.id}
                    data-most-viewed-item
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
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
          <motion.div
            layout
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(index * 0.04, 0.2),
                  }}
                >
                  <ArticleCard post={post} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  );
}
