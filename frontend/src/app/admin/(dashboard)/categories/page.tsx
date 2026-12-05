"use client";

import * as React from "react";
import { Plus, Trash2, FolderTree } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/types/api";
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

export default function AdminCategoriesPage() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<Category | null>(null);

  const loadCategories = React.useCallback(async () => {
    try {
      const res = await fetch("/api/proxy/categories");
      const json = await res.json().catch(() => null);
      setCategories(
        res.ok && json?.success && Array.isArray(json.data) ? json.data : []
      );
    } catch {
      setCategories([]);
    }
  }, []);

  React.useEffect(() => {
    fetch("/api/proxy/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      })
      .catch(() => null);
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/proxy/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          description,
        }),
      });
      if (res.ok) {
        toast.success("Kategori ditambahkan");
        setName("");
        setSlug("");
        setDescription("");
        loadCategories();
      } else {
        toast.error("Gagal menambah kategori");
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
      const res = await fetch(`/api/proxy/admin/categories/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Kategori dihapus");
        loadCategories();
      } else {
        toast.error("Gagal menghapus kategori");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Categories
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola kategori utama artikel blog.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tambah Kategori</CardTitle>
            <CardDescription>Slug dibuat otomatis dari nama.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="cat-name">Nama</FieldLabel>
                  <Input
                    id="cat-name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="Misal: Architecture"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cat-slug">Slug</FieldLabel>
                  <Input
                    id="cat-slug"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="architecture"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cat-desc">Deskripsi</FieldLabel>
                  <Input
                    id="cat-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Deskripsi singkat kategori"
                  />
                </Field>
                <Button type="submit" className="w-full">
                  <Plus data-icon="inline-start" />
                  Simpan Kategori
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          {categories.length === 0 ? (
            <Empty className="border bg-card">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FolderTree />
                </EmptyMedia>
                <EmptyTitle>Belum ada kategori</EmptyTitle>
                <EmptyDescription>
                  Tambahkan kategori baru atau aktifkan backend port 8080.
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
                    {categories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell className="font-medium">{cat.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {cat.slug}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            aria-label="Delete category"
                            onClick={() => setDeleteTarget(cat)}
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
            <AlertDialogTitle>Hapus Kategori?</AlertDialogTitle>
            <AlertDialogDescription>
              Kategori &ldquo;{deleteTarget?.name}&rdquo; akan dihapus.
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
