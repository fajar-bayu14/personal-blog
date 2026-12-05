"use client";

import * as React from "react";
import { MessageSquare, Send } from "lucide-react";
import type { ApiMeta, Comment } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function CommentsSection({ slug }: { slug: string }) {
  const [comments, setComments] = React.useState<Comment[]>([]);
  const [meta, setMeta] = React.useState<ApiMeta | null>(null);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [error, setError] = React.useState("");
  const [form, setForm] = React.useState({
    author_name: "",
    author_email: "",
    content: "",
    website: "",
  });

  React.useEffect(() => {
    let active = true;

    fetch(
      `/api/proxy/posts/${encodeURIComponent(slug)}/comments?page=${page}&per_page=20`
    )
      .then((res) => res.json().catch(() => null))
      .then((json) => {
        if (!active) return;

        if (json?.success) {
          setComments(Array.isArray(json.data) ? json.data : []);
          setMeta(json.meta ?? null);
          setError("");
        } else {
          setComments([]);
          setMeta(null);
          setError(json?.message || "Komentar gagal dimuat.");
        }
      })
      .catch(() => {
        if (active) {
          setComments([]);
          setMeta(null);
          setError("Backend tidak dapat dihubungi.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, slug]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setNotice("");
    setError("");

    try {
      const res = await fetch(
        `/api/proxy/posts/${encodeURIComponent(slug)}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        setError(
          json?.message ||
            (res.status === 429
              ? "Terlalu banyak percobaan komentar."
              : "Komentar gagal dikirim.")
        );
        return;
      }

      setForm((state) => ({ ...state, content: "", website: "" }));
      setNotice("Komentar diterima dan akan tampil setelah moderasi.");
    } catch {
      setError("Backend tidak dapat dihubungi.");
    } finally {
      setSubmitting(false);
    }
  }

  const totalPages = meta?.total_pages ?? 0;

  return (
    <section className="mt-14 border-t-4 border-[var(--nb-border)] pt-10">
      <div className="mb-6 flex items-center gap-2">
        <MessageSquare className="h-6 w-6" />
        <h2 className="font-display text-2xl font-bold uppercase">
          Komentar {meta ? `(${meta.total})` : ""}
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-10 space-y-4 border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 shadow-[4px_4px_0_var(--nb-shadow)]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="comment-name">Nama</Label>
            <Input
              id="comment-name"
              required
              value={form.author_name}
              onChange={(event) =>
                setForm((state) => ({ ...state, author_name: event.target.value }))
              }
              placeholder="Nama Anda"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="comment-email">Email (opsional, tidak publik)</Label>
            <Input
              id="comment-email"
              type="email"
              value={form.author_email}
              onChange={(event) =>
                setForm((state) => ({ ...state, author_email: event.target.value }))
              }
              placeholder="email@example.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="comment-content">Komentar</Label>
          <Textarea
            id="comment-content"
            required
            minLength={3}
            maxLength={2000}
            value={form.content}
            onChange={(event) =>
              setForm((state) => ({ ...state, content: event.target.value }))
            }
            placeholder="Tulis komentar yang konstruktif..."
            className="min-h-28"
          />
        </div>

        <div className="hidden" aria-hidden="true">
          <Label htmlFor="comment-website">Website</Label>
          <Input
            id="comment-website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) =>
              setForm((state) => ({ ...state, website: event.target.value }))
            }
          />
        </div>

        {notice && <p className="font-mono text-xs text-[var(--nb-green)]">{notice}</p>}
        {error && <p className="font-mono text-xs text-destructive">{error}</p>}

        <Button type="submit" disabled={submitting}>
          <Send data-icon="inline-start" />
          {submitting ? "Mengirim..." : "Kirim Komentar"}
        </Button>
      </form>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-[var(--nb-ink-sec)]">
          Belum ada komentar yang disetujui.
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <article
              key={comment.id}
              className="border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold">
                  {comment.author_name}
                </span>
                {comment.created_at && (
                  <span className="font-mono text-xs text-[var(--nb-ink-sec)]">
                    {new Date(comment.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                )}
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {comment.content}
              </p>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1 || loading}
            onClick={() => {
              setLoading(true);
              setPage((value) => Math.max(1, value - 1));
            }}
          >
            Previous
          </Button>
          <Badge variant="outline">
            Page {page} / {totalPages}
          </Badge>
          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages || loading}
            onClick={() => {
              setLoading(true);
              setPage((value) => Math.min(totalPages, value + 1));
            }}
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
