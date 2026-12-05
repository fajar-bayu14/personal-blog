"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

export function LikeButton({
  slug,
  initialLikes,
}: {
  slug: string;
  initialLikes: number;
}) {
  const [likes, setLikes] = React.useState(initialLikes);
  const [pending, setPending] = React.useState(false);

  async function handleLike() {
    if (pending) return;

    setPending(true);

    try {
      const res = await fetch(
        `/api/proxy/posts/${encodeURIComponent(slug)}/like`,
        { method: "POST" }
      );
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        toast.error(
          res.status === 429
            ? "Terlalu banyak like. Coba lagi nanti."
            : "Like gagal dikirim."
        );
        return;
      }

      if (typeof json.data?.likes_count === "number") {
        setLikes(json.data.likes_count);
      }
    } catch {
      toast.error("Backend tidak dapat dihubungi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={pending}
      aria-label="Like this article"
      className="inline-flex items-center gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-2.5 py-1 font-mono text-xs font-bold hover:bg-[var(--nb-red)] hover:text-black disabled:opacity-60"
    >
      <Heart className="h-4 w-4" />
      {likes.toLocaleString("id-ID")} likes
    </button>
  );
}
