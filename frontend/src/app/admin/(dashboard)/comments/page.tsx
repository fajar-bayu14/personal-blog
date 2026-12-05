"use client";

import * as React from "react";
import { Check, Ban, Trash2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import type { AdminComment, ApiMeta, CommentStatus } from "@/types/api";
import { Button } from "@/components/ui/button";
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

const statusVariant: Record<CommentStatus, "default" | "secondary" | "outline"> = {
  approved: "default",
  pending: "secondary",
  spam: "outline",
};

export default function AdminCommentsPage() {
  const [comments, setComments] = React.useState<AdminComment[]>([]);
  const [status, setStatus] = React.useState("pending");
  const [page, setPage] = React.useState(1);
  const [meta, setMeta] = React.useState<ApiMeta | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [deleteTarget, setDeleteTarget] = React.useState<AdminComment | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      params.set("page", String(page));
      const res = await fetch(`/api/proxy/admin/comments?${params.toString()}`);
      const json = await res.json().catch(() => null);

      setComments(
        res.ok && json?.success && Array.isArray(json.data) ? json.data : []
      );
      setMeta(json?.meta ?? null);
    } catch {
      setComments([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  React.useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    params.set("page", String(page));

    fetch(`/api/proxy/admin/comments?${params.toString()}`)
      .then((res) => res.json().catch(() => null))
      .then((json) => {
        if (!active) return;
        setComments(
          json?.success && Array.isArray(json.data) ? json.data : []
        );
        setMeta(json?.meta ?? null);
      })
      .catch(() => {
        if (active) {
          setComments([]);
          setMeta(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [status, page]);

  async function act(comment: AdminComment, action: "approve" | "spam") {
    try {
      const res = await fetch(
        `/api/proxy/admin/comments/${comment.id}/${action}`,
        { method: "PUT" }
      );

      if (res.ok) {
        toast.success(action === "approve" ? "Komentar disetujui" : "Ditandai spam");
        load();
      } else {
        toast.error("Aksi gagal");
      }
    } catch {
      toast.error("Backend tidak terjangkau");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);

    try {
      const res = await fetch(`/api/proxy/admin/comments/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Komentar dihapus");
        load();
      } else {
        toast.error("Gagal menghapus komentar");
      }
    } catch {
      toast.error("Backend tidak terjangkau");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Comment Moderation
        </h1>
        <p className="text-sm text-muted-foreground">
          Setujui, tandai spam, atau hapus komentar pembaca.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Komentar</CardTitle>
          <CardDescription>
            Komentar baru berstatus pending dan tidak tampil sampai disetujui.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ToggleGroup
            value={[status]}
            onValueChange={(values) => {
              const next = values[values.length - 1];
              if (next) {
                setLoading(true);
                setStatus(next);
                setPage(1);
              }
            }}
            variant="outline"
          >
            <ToggleGroupItem value="pending">Pending</ToggleGroupItem>
            <ToggleGroupItem value="approved">Approved</ToggleGroupItem>
            <ToggleGroupItem value="spam">Spam</ToggleGroupItem>
            <ToggleGroupItem value="all">All</ToggleGroupItem>
          </ToggleGroup>

          {loading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : comments.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageSquare />
                </EmptyMedia>
                <EmptyTitle>Tidak ada komentar</EmptyTitle>
                <EmptyDescription>
                  Tidak ada komentar pada filter ini atau backend belum aktif.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Author</TableHead>
                    <TableHead>Comment</TableHead>
                    <TableHead>Post</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comments.map((comment) => (
                    <TableRow key={comment.id}>
                      <TableCell>
                        <div className="font-medium">{comment.author_name}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {comment.author_email || "no email"}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-sm whitespace-pre-wrap text-sm">
                        {comment.content}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {comment.post?.title || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[comment.status]}>
                          {comment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {comment.status !== "approved" && (
                            <Button
                              size="icon-sm"
                              variant="outline"
                              aria-label="Approve comment"
                              onClick={() => act(comment, "approve")}
                            >
                              <Check />
                            </Button>
                          )}
                          {comment.status !== "spam" && (
                            <Button
                              size="icon-sm"
                              variant="outline"
                              aria-label="Mark spam"
                              onClick={() => act(comment, "spam")}
                            >
                              <Ban />
                            </Button>
                          )}
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            aria-label="Delete comment"
                            onClick={() => setDeleteTarget(comment)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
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
                onClick={() => {
                  setLoading(true);
                  setPage((value) => Math.max(1, value - 1));
                }}
              >
                Previous
              </Button>
              <span className="font-mono text-xs">
                Page {page} / {meta.total_pages}
              </span>
              <Button
                variant="outline"
                disabled={page >= meta.total_pages || loading}
                onClick={() => {
                  setLoading(true);
                  setPage((value) => Math.min(meta.total_pages, value + 1));
                }}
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
            <AlertDialogTitle>Hapus Komentar?</AlertDialogTitle>
            <AlertDialogDescription>
              Komentar akan dihapus permanen dan counter artikel disesuaikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
