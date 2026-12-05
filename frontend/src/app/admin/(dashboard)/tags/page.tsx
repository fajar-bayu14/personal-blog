"use client";

import * as React from "react";
import { Plus, Trash2, Tags } from "lucide-react";
import { toast } from "sonner";
import type { Tag } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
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

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default function AdminTagsPage() {
  const [tags, setTags] = React.useState<Tag[]>([]);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<Tag | null>(null);

  const loadTags = React.useCallback(async () => {
    try {
      const res = await fetch("/api/proxy/tags");
      const json = await res.json().catch(() => null);
      setTags(
        res.ok && json?.success && Array.isArray(json.data) ? json.data : []
      );
    } catch {
      setTags([]);
    }
  }, []);

  React.useEffect(() => {
    fetch("/api/proxy/tags")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setTags(json.data);
        }
      })
      .catch(() => null);
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/proxy/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug: slug || slugify(name) }),
      });
      if (res.ok) {
        toast.success("Tag ditambahkan");
        setName("");
        setSlug("");
        loadTags();
      } else {
        toast.error("Gagal menambah tag");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    try {
      const res = await fetch(`/api/proxy/admin/tags/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Tag dihapus");
        loadTags();
      } else {
        toast.error("Gagal menghapus tag");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Tags
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola label topik artikel.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tambah Tag</CardTitle>
            <CardDescription>Slug dibuat otomatis dari nama tag.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="tag-name">Nama Tag</FieldLabel>
                  <Input
                    id="tag-name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="Misal: Next.js"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="tag-slug">Slug</FieldLabel>
                  <Input
                    id="tag-slug"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="nextjs"
                  />
                </Field>
                <Button type="submit" className="w-full">
                  <Plus data-icon="inline-start" />
                  Simpan Tag
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          {tags.length === 0 ? (
            <Empty className="border bg-card">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Tags />
                </EmptyMedia>
                <EmptyTitle>Belum ada tag</EmptyTitle>
                <EmptyDescription>
                  Tambahkan tag baru atau aktifkan backend port 8080.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tags.map((tag) => (
                      <TableRow key={tag.id}>
                        <TableCell className="font-medium">#{tag.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {tag.slug}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            aria-label="Delete tag"
                            onClick={() => setDeleteTarget(tag)}
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="admin-theme">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Tag?</AlertDialogTitle>
            <AlertDialogDescription>
              Tag &ldquo;#{deleteTarget?.name}&rdquo; akan dihapus permanen.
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
