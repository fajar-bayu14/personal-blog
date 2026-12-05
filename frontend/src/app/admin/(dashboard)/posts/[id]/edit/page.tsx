"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import type { Post } from "@/types/api";
import { PostEditor } from "@/components/admin/post-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardTitle } from "@/components/ui/card";

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = React.useState<Post | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch(`/api/proxy/admin/posts/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && json.data) {
          setPost(json.data);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <Card className="p-6">
        <CardTitle className="mb-2">Artikel Tidak Ditemukan</CardTitle>
        <p className="text-sm text-[var(--nb-ink-sec)]">
          Pastikan backend API pada port 8080 aktif dan ID artikel valid.
        </p>
      </Card>
    );
  }

  return <PostEditor initialPost={post} />;
}
