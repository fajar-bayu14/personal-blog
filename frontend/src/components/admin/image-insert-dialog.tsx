"use client";

import * as React from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  isAllowedImageUrl,
  sanitizeAltText,
} from "@/lib/seo";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

interface UploadedMedia {
  url_path: string;
  alt_text?: string | null;
  original_name?: string;
}

export function ImageInsertDialog({
  open,
  onOpenChange,
  onInsert,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (url: string, alt: string) => void;
}) {
  const [mode, setMode] = React.useState<"upload" | "url">("upload");
  const [url, setUrl] = React.useState("");
  const [alt, setAlt] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  function closeDialog() {
    setUrl("");
    setAlt("");
    setFile(null);
    setError("");
    setUploading(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    onOpenChange(false);
  }

  async function handleUpload() {
    if (!file) {
      setError("Pilih file gambar terlebih dahulu.");
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setUploading(true);
    setError("");

    const form = new FormData();
    form.append("file", file);

    const trimmedAlt = sanitizeAltText(alt);

    if (trimmedAlt) {
      form.append("alt_text", trimmedAlt);
    }

    try {
      const res = await fetch("/api/proxy/admin/media", {
        method: "POST",
        body: form,
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        setError(json?.message || "Upload gambar gagal.");
        return;
      }

      const media = json.data as UploadedMedia;
      const altText =
        trimmedAlt ||
        sanitizeAltText(media.alt_text || media.original_name || "Gambar");

      onInsert(media.url_path, altText);
      closeDialog();
    } catch {
      setError("Backend tidak dapat dihubungi.");
    } finally {
      setUploading(false);
    }
  }

  function handleUrl() {
    const trimmed = url.trim();

    if (!trimmed) {
      setError("URL gambar wajib diisi.");
      return;
    }

    if (!isAllowedImageUrl(trimmed)) {
      setError("Gunakan URL http(s) atau path /uploads/.");
      return;
    }

    onInsert(trimmed, sanitizeAltText(alt));
    closeDialog();
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (mode === "upload") {
      void handleUpload();
      return;
    }

    handleUrl();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          closeDialog();
          return;
        }

        onOpenChange(true);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="size-5" />
              Sisipkan Gambar
            </DialogTitle>
            <DialogDescription>
              Upload gambar baru atau tempel URL. Hasilnya disisipkan sebagai
              sintaks Markdown <code className="font-mono">![alt](url)</code>.
            </DialogDescription>
          </DialogHeader>

          <Tabs
            value={mode}
            onValueChange={(value) => {
              setMode(value as "upload" | "url");
              setError("");
            }}
          >
            <TabsList className="w-full">
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="url">URL</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="pt-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="image-file">File Gambar</Label>
                <Input
                  ref={fileInputRef}
                  id="image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null);
                    setError("");
                  }}
                />
                <p className="font-mono text-xs text-muted-foreground">
                  JPG, PNG, atau WebP. Maksimal 5 MB. Otomatis dikonversi ke WebP.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="url" className="pt-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="image-url">URL Gambar</Label>
                <Input
                  id="image-url"
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setError("");
                  }}
                  placeholder="https://example.com/image.jpg atau /uploads/demo/image.jpg"
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex flex-col gap-2">
            <Label htmlFor="image-alt">Alt Text</Label>
            <Input
              id="image-alt"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder="Deskripsi singkat gambar"
            />
          </div>

          {error && (
            <p className="font-mono text-xs text-destructive" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={closeDialog}
              disabled={uploading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={uploading}>
              {uploading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Upload data-icon="inline-start" />
              )}
              {uploading ? "Mengupload..." : "Sisipkan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
