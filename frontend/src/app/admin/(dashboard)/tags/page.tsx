"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Tag } from "@/types/api";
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

export default function AdminTagsPage() {
  const [tags, setTags] = React.useState<Tag[]>([]);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");

  const loadTags = React.useCallback(async () => {
    try {
      const res = await fetch("/api/proxy/tags");
      const json = await res.json().catch(() => null);
      setTags(res.ok && json?.success && Array.isArray(json.data) ? json.data : []);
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

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`/api/proxy/admin/tags/${id}`, { method: "DELETE" });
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
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Tags</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tambah Tag</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tag-name">Nama Tag</Label>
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
              </div>
              <div className="space-y-2">
                <Label htmlFor="tag-slug">Slug</Label>
                <Input
                  id="tag-slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="nextjs"
                />
              </div>
              <Button type="submit" variant="accent" className="w-full">
                <Plus className="h-4 w-4" />
                Simpan Tag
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
              {tags.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-[var(--nb-ink-sec)]">
                    Belum ada tag (atau backend port 8080 belum aktif).
                  </TableCell>
                </TableRow>
              ) : (
                tags.map((tag) => (
                  <TableRow key={tag.id}>
                    <TableCell className="font-display font-bold">#{tag.name}</TableCell>
                    <TableCell className="font-mono text-xs">{tag.slug}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="destructive"
                        aria-label="Delete tag"
                        onClick={() => handleDelete(tag.id)}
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
