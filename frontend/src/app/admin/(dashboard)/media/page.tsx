"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Upload, Copy, Trash2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import type { Media } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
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

export default function AdminMediaPage() {
  const [items, setItems] = React.useState<Media[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Media | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const loadMedia = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/proxy/admin/media");
      const json = await res.json().catch(() => null);
      setItems(
        res.ok && json?.success && Array.isArray(json.data) ? json.data : []
      );
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetch("/api/proxy/admin/media")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setItems(json.data);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/proxy/admin/media", {
        method: "POST",
        body: form,
      });
      if (res.ok) {
        toast.success("Media berhasil diupload & dikonversi ke WebP");
        loadMedia();
      } else {
        toast.error("Upload gagal (pastikan backend port 8080 aktif)");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    try {
      const res = await fetch(`/api/proxy/admin/media/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Media dihapus");
        loadMedia();
      } else {
        toast.error("Gagal menghapus media");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    }
  }

  function copyMarkdown(item: Media) {
    navigator.clipboard.writeText(
      `![${item.alt_text || item.original_name}](${item.url_path})`
    );
    toast.success("Markdown image disalin");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Media Library
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload JPG/PNG/WebP — otomatis dioptimasi ke WebP oleh backend CI4.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
          <Button
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Upload data-icon="inline-start" />
            )}
            {uploading ? "Uploading..." : "Upload Image"}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : items.length === 0 ? (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImageIcon />
            </EmptyMedia>
            <EmptyTitle>Belum ada media</EmptyTitle>
            <EmptyDescription>
              Upload gambar atau pastikan backend port 8080 sedang berjalan.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.18, delay: Math.min(idx * 0.03, 0.15) }}
              >
                <Card className="overflow-hidden pt-0">
                  <div className="aspect-video border-b bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url_path}
                      alt={item.alt_text || item.original_name}
                      className="size-full object-cover"
                    />
                  </div>
                  <CardContent className="p-4">
                    <p className="truncate font-mono text-xs font-medium">
                      {item.original_name}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {item.width}x{item.height} • {Math.round(item.size_bytes / 1024)} KB
                    </p>
                  </CardContent>
                  <CardFooter className="justify-between gap-2 p-4 pt-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyMarkdown(item)}
                    >
                      <Copy data-icon="inline-start" />
                      Copy MD
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Delete media"
                    >
                      <Trash2 />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="admin-theme">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Media?</AlertDialogTitle>
            <AlertDialogDescription>
              File &ldquo;{deleteTarget?.original_name}&rdquo; akan dihapus permanen.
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
