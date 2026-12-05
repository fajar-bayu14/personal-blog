"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Plus, Pencil, Trash2, FileText, Search } from "lucide-react";
import { toast } from "sonner";
import type { ApiMeta, Post, PostStatus } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusBadgeVariant: Record<PostStatus, "default" | "secondary" | "outline"> = {
  published: "default",
  draft: "secondary",
  scheduled: "outline",
};

export default function AdminPostsPage() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [meta, setMeta] = React.useState<ApiMeta | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Post | null>(null);

  const fetchPosts = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());
      params.set("page", String(page));
      const res = await fetch(`/api/proxy/admin/posts?${params.toString()}`);
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && Array.isArray(json.data)) {
        setPosts(json.data);
        setMeta(json.meta ?? null);
      } else {
        setPosts([]);
        setMeta(null);
      }
    } catch {
      setPosts([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  React.useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("q", search.trim());
    params.set("page", String(page));

    fetch(`/api/proxy/admin/posts?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setPosts(json.data);
          setMeta(json.meta ?? null);
        } else {
          setPosts([]);
          setMeta(null);
        }
      })
      .catch(() => {
        setPosts([]);
        setMeta(null);
      })
      .finally(() => setLoading(false));
  }, [statusFilter, search, page]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    try {
      const res = await fetch(`/api/proxy/admin/posts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Artikel dihapus");
        fetchPosts();
      } else {
        toast.error("Gagal menghapus artikel");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Posts Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola artikel draft, terjadwal, dan terbit.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/admin/posts/new" />}>
          <Plus data-icon="inline-start" />
          New Post
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Artikel</CardTitle>
          <CardDescription>
            Filter berdasarkan status atau cari judul artikel.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari judul artikel..."
                className="pl-9"
              />
            </div>

            <ToggleGroup
              value={[statusFilter]}
              onValueChange={(vals) => {
                const next = vals[vals.length - 1];
                if (next) {
                  setStatusFilter(next);
                  setPage(1);
                }
              }}
              variant="outline"
            >
              <ToggleGroupItem value="all">All</ToggleGroupItem>
              <ToggleGroupItem value="published">Published</ToggleGroupItem>
              <ToggleGroupItem value="draft">Draft</ToggleGroupItem>
            </ToggleGroup>
          </div>

          {loading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : posts.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText />
                </EmptyMedia>
                <EmptyTitle>Belum ada artikel</EmptyTitle>
                <EmptyDescription>
                  Belum ada data artikel yang cocok atau backend port 8080 belum aktif.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button nativeButton={false} render={<Link href="/admin/posts/new" />}>
                  <Plus data-icon="inline-start" />
                  Tulis Artikel Pertama
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post, idx) => (
                    <motion.tr
                      key={post.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, delay: Math.min(idx * 0.03, 0.15) }}
                      data-slot="table-row"
                      className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                    >
                      <TableCell>
                        <div className="font-medium">{post.title}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          /{post.slug}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusBadgeVariant[post.status ?? "draft"]}>
                          {post.status ?? "draft"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {post.views_count}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {post.updated_at
                          ? new Date(post.updated_at).toLocaleDateString("id-ID")
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Edit post"
                            nativeButton={false}
                            render={<Link href={`/admin/posts/${post.id}/edit`} />}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            aria-label="Delete post"
                            onClick={() => setDeleteTarget(post)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between border-t pt-4">
              <Button
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Previous
              </Button>
              <span className="font-mono text-xs">
                Page {page} / {meta.total_pages}
              </span>
              <Button
                variant="outline"
                disabled={page >= meta.total_pages || loading}
                onClick={() =>
                  setPage((value) => Math.min(meta.total_pages, value + 1))
                }
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="admin-theme">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Artikel?</AlertDialogTitle>
            <AlertDialogDescription>
              Artikel &ldquo;{deleteTarget?.title}&rdquo; akan dihapus permanen dan
              tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
