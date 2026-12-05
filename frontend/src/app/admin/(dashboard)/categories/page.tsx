"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  const loadCategories = React.useCallback(async () => {
    try {
      const res = await fetch("/api/proxy/categories");
      const json = await res.json().catch(() => null);
      setCategories(res.ok && json?.success && Array.isArray(json.data) ? json.data : []);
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

  async function handleDelete(id: number) {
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
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Categories</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tambah Kategori</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cat-name">Nama</Label>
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
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="architecture"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-desc">Deskripsi</Label>
                <Input
                  id="cat-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Deskripsi singkat kategori"
                />
              </div>
              <Button type="submit" variant="accent" className="w-full">
                <Plus className="h-4 w-4" />
                Simpan Kategori
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-[var(--nb-ink-sec)]">
                    Belum ada kategori (atau backend port 8080 belum aktif).
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-display font-bold">{cat.name}</TableCell>
                    <TableCell className="font-mono text-xs">{cat.slug}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="destructive"
                        aria-label="Delete category"
                        onClick={() => handleDelete(cat.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
