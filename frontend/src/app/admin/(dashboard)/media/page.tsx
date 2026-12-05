"use client";

import * as React from "react";
import { Upload, Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Media } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminMediaPage() {
  const [items, setItems] = React.useState<Media[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);

  const loadMedia = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/proxy/admin/media");
      const json = await res.json().catch(() => null);
      setItems(res.ok && json?.success && Array.isArray(json.data) ? json.data : []);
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
    }
  }

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`/api/proxy/admin/media/${id}`, { method: "DELETE" });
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
    navigator.clipboard.writeText(`![${item.alt_text || item.original_name}](${item.url_path})`);
    toast.success("Markdown image disalin");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Media Library</h1>
          <p className="text-sm text-[var(--nb-ink-sec)]">
            Upload JPG/PNG/WebP — otomatis dioptimasi ke WebP oleh backend CI4.
          </p>
        </div>
        <label className="inline-flex cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
          <span className="inline-flex h-11 items-center gap-2 border-4 border-[var(--nb-border)] bg-[var(--nb-yellow)] px-5 font-display text-sm font-bold text-black shadow-[4px_4px_0_var(--nb-shadow)]">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload Image"}
          </span>
        </label>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="font-display font-bold">Belum ada media</p>
          <p className="mt-1 text-sm text-[var(--nb-ink-sec)]">
            Upload gambar atau pastikan backend port 8080 sedang berjalan.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="aspect-video border-b-[3px] border-[var(--nb-border)] bg-[var(--nb-muted)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url_path}
                  alt={item.alt_text || item.original_name}
                  className="h-full w-full object-cover"
                />
              </div>
              <CardContent className="p-4">
                <p className="truncate font-mono text-xs font-bold">
                  {item.original_name}
                </p>
                <p className="font-mono text-xs text-[var(--nb-ink-sec)]">
                  {item.width}x{item.height} • {Math.round(item.size_bytes / 1024)} KB
                </p>
              </CardContent>
              <CardFooter className="justify-between p-4 pt-0 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyMarkdown(item)}
                  aria-label="Copy Markdown"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy MD
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete media"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
