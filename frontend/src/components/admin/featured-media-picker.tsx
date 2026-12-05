"use client";

import * as React from "react";
import type { Media } from "@/types/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

export function FeaturedMediaPicker({
  open,
  onOpenChange,
  selectedId,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId: number | null;
  onSelect: (media: Media) => void;
}) {
  const [items, setItems] = React.useState<Media[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!open) return;

    let active = true;

    fetch("/api/proxy/admin/media?per_page=50")
      .then((res) => res.json().catch(() => null))
      .then((json) => {
        if (!active) return;

        if (json?.success && Array.isArray(json.data)) {
          setItems(json.data);
          setError("");
        } else {
          setItems([]);
          setError(json?.message || "Media gagal dimuat.");
        }
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setError("Media library tidak dapat dihubungi.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Pilih Featured Image</DialogTitle>
          <DialogDescription>
            Gambar utama untuk kartu artikel dan hero halaman baca.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="aspect-video w-full" />
          </div>
        ) : error ? (
          <p className="font-mono text-xs text-destructive">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada media. Upload gambar terlebih dahulu.
          </p>
        ) : (
          <div className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onOpenChange(false);
                }}
                className={`group overflow-hidden border-[3px] bg-[var(--nb-surface)] text-left ${
                  selectedId === item.id
                    ? "border-[var(--nb-blue)]"
                    : "border-[var(--nb-border)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url_path}
                  alt={item.alt_text || item.original_name}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                />
                <span className="block truncate px-2 py-1.5 font-mono text-xs">
                  {item.original_name}
                </span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
