"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bold, Italic, Code, Link as LinkIcon, Heading2, Save, Eye } from "lucide-react";
import { toast } from "sonner";
import type { Post, PostStatus } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownRenderer } from "@/components/public/markdown-renderer";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function PostEditor({ initialPost }: { initialPost?: Partial<Post> }) {
  const router = useRouter();
  const isEditing = Boolean(initialPost?.id);

  const [title, setTitle] = React.useState(initialPost?.title ?? "");
  const [slug, setSlug] = React.useState(initialPost?.slug ?? "");
  const [excerpt, setExcerpt] = React.useState(initialPost?.excerpt ?? "");
  const [contentMd, setContentMd] = React.useState(
    initialPost?.content_md ?? "## Pendahuluan\n\nMulai menulis artikel Anda di sini..."
  );
  const [status, setStatus] = React.useState<PostStatus>(
    initialPost?.status ?? "draft"
  );
  const [isFeatured, setIsFeatured] = React.useState(
    initialPost?.is_featured ?? false
  );

  // SEO Toolkit
  const [metaTitle, setMetaTitle] = React.useState(initialPost?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = React.useState(
    initialPost?.meta_description ?? ""
  );
  const [canonicalUrl, setCanonicalUrl] = React.useState(
    initialPost?.canonical_url ?? ""
  );
  const [ogImageUrl, setOgImageUrl] = React.useState(
    initialPost?.og_image_url ?? ""
  );
  const [noindex, setNoindex] = React.useState(initialPost?.noindex ?? false);
  const [saving, setSaving] = React.useState(false);

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-save draft to localStorage
  React.useEffect(() => {
    const key = isEditing ? `draft-post-${initialPost?.id}` : "draft-post-new";
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ title, slug, excerpt, contentMd, metaTitle, metaDescription })
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [title, slug, excerpt, contentMd, metaTitle, metaDescription, isEditing, initialPost?.id]);

  function insertSnippet(before: string, after = "") {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = contentMd.slice(start, end);
    const next =
      contentMd.slice(0, start) + before + selected + after + contentMd.slice(end);
    setContentMd(next);
  }

  async function handleSave(targetStatus?: PostStatus) {
    if (!title.trim()) {
      toast.error("Judul artikel wajib diisi");
      return;
    }

    setSaving(true);
    const payload = {
      title,
      slug: slug || slugify(title),
      excerpt,
      content_md: contentMd,
      status: targetStatus ?? status,
      is_featured: isFeatured,
      meta_title: metaTitle || null,
      meta_description: metaDescription || null,
      canonical_url: canonicalUrl || null,
      og_image_url: ogImageUrl || null,
      noindex,
    };

    try {
      const endpoint = isEditing
        ? `/api/proxy/admin/posts/${initialPost?.id}`
        : "/api/proxy/admin/posts";
      const res = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        toast.error(json?.message || "Gagal menyimpan artikel (pastikan backend port 8080 aktif)");
        return;
      }
      toast.success("Artikel berhasil disimpan");
      router.push("/admin/posts");
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    } finally {
      setSaving(false);
    }
  }

  const serpTitle = metaTitle || title || "Judul Artikel Anda di Google Search";
  const serpDesc =
    metaDescription ||
    excerpt ||
    "Deskripsi singkat artikel Anda akan tampil di hasil pencarian Google seperti ini.";
  const serpUrl = `https://myblog.dev/blog/${slug || "judul-artikel"}`;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 shadow-[6px_6px_0_var(--nb-shadow)]">
        <div>
          <h1 className="font-display text-2xl font-bold">
            {isEditing ? "Edit Artikel" : "Tulis Artikel Baru"}
          </h1>
          <p className="text-xs text-[var(--nb-ink-sec)] font-mono">
            Auto-save lokal aktif • Status: {status.toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            disabled={saving}
            onClick={() => handleSave("draft")}
          >
            <Save className="h-4 w-4" />
            Save Draft
          </Button>
          <Button
            variant="accent"
            disabled={saving}
            onClick={() => handleSave("published")}
          >
            <Eye className="h-4 w-4" />
            Publish Post
          </Button>
        </div>
      </div>

      {/* Main Editor + SEO Tabs */}
      <Tabs defaultValue="content">
        <TabsList>
          <TabsTrigger value="content">Markdown &amp; Live Preview</TabsTrigger>
          <TabsTrigger value="seo">SEO Toolkit &amp; SERP Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="post-title">Judul Artikel</Label>
                  <Input
                    id="post-title"
                    value={title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setTitle(nextTitle);
                      if (!isEditing && !initialPost?.slug) {
                        setSlug(slugify(nextTitle));
                      }
                    }}
                    placeholder="Misal: Membangun Headless CMS dengan CI4 & Next.js"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="post-slug">Custom Slug</Label>
                  <Input
                    id="post-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="membangun-headless-cms"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="post-excerpt">Excerpt / Ringkasan</Label>
                <Textarea
                  id="post-excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Ringkasan singkat artikel untuk feed dan meta description fallback..."
                  className="min-h-[72px]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-3">
                  <Label htmlFor="post-status">Status</Label>
                  <select
                    id="post-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PostStatus)}
                    className="h-10 border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 font-mono text-sm font-bold"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <Label htmlFor="post-featured">Featured Post</Label>
                  <Switch
                    id="post-featured"
                    checked={isFeatured}
                    onCheckedChange={setIsFeatured}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Split-Pane Markdown Editor & Live Preview */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="flex flex-col">
              <CardHeader className="border-b-[3px] border-[var(--nb-border)] py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">Markdown Editor</CardTitle>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label="Heading 2"
                      onClick={() => insertSnippet("\n## ")}
                    >
                      <Heading2 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label="Bold"
                      onClick={() => insertSnippet("**", "**")}
                    >
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label="Italic"
                      onClick={() => insertSnippet("*", "*")}
                    >
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label="Code block"
                      onClick={() => insertSnippet("\n```ts\n", "\n```\n")}
                    >
                      <Code className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label="Link"
                      onClick={() => insertSnippet("[", "](https://)")}
                    >
                      <LinkIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0">
                <Textarea
                  ref={textareaRef}
                  value={contentMd}
                  onChange={(e) => setContentMd(e.target.value)}
                  className="min-h-[420px] border-0 focus-visible:outline-none p-4"
                  placeholder="Tulis konten Markdown di sini..."
                />
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader className="border-b-[3px] border-[var(--nb-border)] py-3 bg-[var(--nb-paper)]">
                <CardTitle className="text-base">Live Reader Preview</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-6 bg-[var(--nb-paper)] max-h-[480px]">
                <MarkdownRenderer content={contentMd} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="seo" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>SEO Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="meta-title">Meta Title</Label>
                  <span className="font-mono text-xs text-[var(--nb-ink-sec)]">
                    {metaTitle.length}/60
                  </span>
                </div>
                <Input
                  id="meta-title"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Judul SEO (maks ~60 karakter)"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="meta-desc">Meta Description</Label>
                  <span className="font-mono text-xs text-[var(--nb-ink-sec)]">
                    {metaDescription.length}/160
                  </span>
                </div>
                <Textarea
                  id="meta-desc"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Deskripsi SEO (maks ~160 karakter)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="canonical-url">Canonical URL (Opsional)</Label>
                <Input
                  id="canonical-url"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder="https://myblog.dev/blog/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="og-image">OG Image URL</Label>
                <Input
                  id="og-image"
                  value={ogImageUrl}
                  onChange={(e) => setOgImageUrl(e.target.value)}
                  placeholder="http://localhost:8080/uploads/..."
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Label htmlFor="noindex">Noindex (Sembunyikan dari Google)</Label>
                <Switch
                  id="noindex"
                  checked={noindex}
                  onCheckedChange={setNoindex}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live Google SERP Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-[3px] border-[var(--nb-border)] bg-white p-5 text-left text-black">
                <p className="truncate font-mono text-xs text-[#15803d]">
                  {serpUrl}
                </p>
                <h3 className="mt-1 line-clamp-1 font-sans text-lg font-bold text-[#1a0dab]">
                  {serpTitle}
                </h3>
                <p className="mt-1 line-clamp-2 font-sans text-sm text-[#4d5156]">
                  {serpDesc}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
