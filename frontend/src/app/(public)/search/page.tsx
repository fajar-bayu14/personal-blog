"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search as SearchIcon } from "lucide-react";
import type { Post } from "@/types/api";
import { Input, Badge, Card } from "@/components/public/nb-ui";
import { ArticleCard, ArticleCardSkeleton } from "@/components/public/article-card";

function SearchClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = React.useState(initialQuery);
  const [results, setResults] = React.useState<Post[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [offline, setOffline] = React.useState(false);
  const [searched, setSearched] = React.useState(false);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setOffline(false);
      try {
        const res = await fetch(
          `/api/proxy/posts?q=${encodeURIComponent(trimmed)}&per_page=12`
        );
        if (res.status === 503) {
          setOffline(true);
          setResults([]);
        } else {
          const json = await res.json().catch(() => null);
          setResults(Array.isArray(json?.data) ? json.data : []);
        }
      } catch {
        setOffline(true);
        setResults([]);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="space-y-8">
      <div className="border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 shadow-[6px_6px_0_var(--nb-shadow)]">
        <Badge variant="yellow" className="mb-2">
          SQLite FTS5 Search
        </Badge>
        <h1 className="font-display text-3xl font-bold mb-4">
          Cari Artikel
        </h1>
        <div className="relative">
          <SearchIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-[var(--nb-ink-sec)]" />
          <Input
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              if (!next.trim()) {
                setResults([]);
                setSearched(false);
                setOffline(false);
              }
            }}
            placeholder="Ketik kata kunci judul atau isi artikel..."
            aria-label="Search articles"
            className="pl-11 h-12 text-base"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
        </div>
      ) : offline ? (
        <Card className="p-6">
          <p className="font-display font-bold">
            Backend API di port 8080 belum aktif.
          </p>
          <p className="mt-1 text-sm text-[var(--nb-ink-sec)]">
            Pencarian FTS5 akan bekerja otomatis saat backend CodeIgniter 4 dijalankan pada port 8080.
          </p>
        </Card>
      ) : searched && results.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="font-display font-bold">
            Tidak ada hasil untuk &ldquo;{query}&rdquo;
          </p>
        </Card>
      ) : results.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {results.map((post, idx) => (
              <motion.div
                key={post.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.2) }}
              >
                <ArticleCard post={post} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
