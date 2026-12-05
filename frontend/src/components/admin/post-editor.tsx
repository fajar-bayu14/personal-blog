"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bold,
  Italic,
  Code,
  Link as LinkIcon,
  Heading2,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import type { Category, Media, Post, PostStatus, Tag } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { ImageInsertDialog } from "@/components/admin/image-insert-dialog";
import { FeaturedMediaPicker } from "@/components/admin/featured-media-picker";
import {
  buildCanonicalUrl,
  buildMetaDescription,
  buildMetaTitle,
  firstMarkdownImage,
  slugify,
} from "@/lib/seo";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownRenderer } from "@/components/public/markdown-renderer";

export function PostEditor({ initialPost }: { initialPost?: Partial<Post> }) {
  const router = useRouter();
  const isEditing = Boolean(initialPost?.id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const [title, setTitle] = React.useState(initialPost?.title ?? "");
  const [slug, setSlug] = React.useState(initialPost?.slug ?? "");
  const [excerpt, setExcerpt] = React.useState(initialPost?.excerpt ?? "");
  const [contentMd, setContentMd] = React.useState(
    initialPost?.content_md ??
      "## Pendahuluan\n\nMulai menulis artikel Anda di sini..."
  );
  const [status, setStatus] = React.useState<PostStatus>(
    initialPost?.status ?? "draft"
  );
  const [isFeatured, setIsFeatured] = React.useState(
    initialPost?.is_featured ?? false
  );
  const [categoryId, setCategoryId] = React.useState(
    initialPost?.category_id ? String(initialPost.category_id) : "none"
  );
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [tags, setTags] = React.useState<Tag[]>([]);
  const [tagIds, setTagIds] = React.useState<number[]>(
    initialPost?.tags?.map((tag) => tag.id) ?? []
  );
  const [featuredMediaId, setFeaturedMediaId] = React.useState<number | null>(
    initialPost?.featured_media_id ?? null
  );
  const [featuredMedia, setFeaturedMedia] = React.useState<Media | null>(
    initialPost?.featured_media ?? null
  );
  const [mediaPickerOpen, setMediaPickerOpen] = React.useState(false);

  const [metaTitle, setMetaTitle] = React.useState(
    initialPost?.meta_title ?? ""
  );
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
  const [imageDialogOpen, setImageDialogOpen] = React.useState(false);
  const [touched, setTouched] = React.useState({
    metaTitle: Boolean(initialPost?.meta_title),
    metaDescription: Boolean(initialPost?.meta_description),
    canonical: Boolean(initialPost?.canonical_url),
    ogImage: Boolean(initialPost?.og_image_url),
  });

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    let active = true;

    fetch("/api/proxy/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      })
      .catch(() => null);

    fetch("/api/proxy/tags")
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setTags(json.data);
        }
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    const key = isEditing ? `draft-post-${initialPost?.id}` : "draft-post-new";
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({
            title,
            slug,
            excerpt,
            contentMd,
            metaTitle,
            metaDescription,
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [
    title,
    slug,
    excerpt,
    contentMd,
    metaTitle,
    metaDescription,
    isEditing,
    initialPost?.id,
  ]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);

    const nextSlug = isEditing ? slug : slugify(nextTitle);

    if (!isEditing) {
      setSlug(nextSlug);
    }

    if (!touched.metaTitle) {
      setMetaTitle(buildMetaTitle(nextTitle));
    }

    if (!touched.canonical) {
      setCanonicalUrl(buildCanonicalUrl(siteUrl, nextSlug));
    }
  }

  function handleExcerptChange(nextExcerpt: string) {
    setExcerpt(nextExcerpt);

    if (!touched.metaDescription) {
      setMetaDescription(buildMetaDescription(nextExcerpt, contentMd));
    }
  }

  function handleContentChange(nextContent: string) {
    setContentMd(nextContent);

    if (!touched.metaDescription) {
      setMetaDescription(buildMetaDescription(excerpt, nextContent));
    }

    if (!touched.ogImage) {
      setOgImageUrl(firstMarkdownImage(nextContent) ?? "");
    }
  }

  function insertSnippet(before: string, after = "") {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = contentMd.slice(start, end);
    const next =
      contentMd.slice(0, start) + before + selected + after + contentMd.slice(end);

    handleContentChange(next);

    requestAnimationFrame(() => {
      const cursor = start + before.length + selected.length + after.length;
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  }

  function insertImage(url: string, alt: string) {
    insertSnippet(`![${alt}](${url})`);

    if (!touched.ogImage) {
      setOgImageUrl(url);
    }
  }

  function regenerateSeo() {
    const nextSlug = isEditing ? slug : slugify(title);

    if (!isEditing) {
      setSlug(nextSlug);
    }

    setTouched({
      metaTitle: false,
      metaDescription: false,
      canonical: false,
      ogImage: false,
    });
    setMetaTitle(buildMetaTitle(title));
    setMetaDescription(buildMetaDescription(excerpt, contentMd));
    setCanonicalUrl(buildCanonicalUrl(siteUrl, nextSlug));
    setOgImageUrl(firstMarkdownImage(contentMd) ?? "");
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
      category_id: categoryId === "none" ? null : Number(categoryId),
      tag_ids: tagIds,
      featured_media_id: featuredMediaId,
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
        toast.error(
          json?.message ||
            "Gagal menyimpan artikel (pastikan backend port 8080 aktif)"
        );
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
  const serpUrl =
    canonicalUrl || buildCanonicalUrl(siteUrl, slug || "judul-artikel");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {isEditing ? "Edit Artikel" : "Tulis Artikel Baru"}
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            Auto-save lokal aktif • Status: {status.toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            disabled={saving}
            onClick={() => handleSave("draft")}
          >
            {saving ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Save data-icon="inline-start" />
            )}
            Save Draft
          </Button>
          <Button disabled={saving} onClick={() => handleSave("published")}>
            {saving ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Eye data-icon="inline-start" />
            )}
            Publish Post
          </Button>
        </div>
      </div>

      <Tabs defaultValue="content">
        <TabsList>
          <TabsTrigger value="content">Markdown &amp; Live Preview</TabsTrigger>
          <TabsTrigger value="seo">SEO Toolkit &amp; SERP Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="flex flex-col gap-6 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Artikel</CardTitle>
              <CardDescription>
                Atur judul, URL, ringkasan, dan status publikasi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <input type="hidden" name="slug" value={slug} />
                <Field>
                  <FieldLabel htmlFor="post-title">Judul Artikel</FieldLabel>
                  <Input
                    id="post-title"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Misal: Membangun Headless CMS dengan CI4 & Next.js"
                  />
                  <FieldDescription className="mt-2 break-all font-mono">
                    {siteUrl}/blog/{slug || "judul-artikel"}
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="post-excerpt">
                    Excerpt / Ringkasan
                  </FieldLabel>
                  <Textarea
                    id="post-excerpt"
                    value={excerpt}
                    onChange={(e) => handleExcerptChange(e.target.value)}
                    placeholder="Ringkasan singkat artikel untuk feed dan meta description fallback..."
                    className="min-h-20"
                  />
                </Field>

                <Field>
                  <FieldLabel>Featured Image</FieldLabel>
                  <div className="flex flex-wrap items-center gap-3">
                    {featuredMedia ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={featuredMedia.url_path}
                        alt={featuredMedia.alt_text || featuredMedia.original_name}
                        className="h-20 w-32 border-[3px] border-[var(--nb-border)] object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-32 items-center justify-center border-[3px] border-dashed border-[var(--nb-border)] font-mono text-[10px] text-muted-foreground">
                        Belum dipilih
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setMediaPickerOpen(true)}
                    >
                      <ImageIcon data-icon="inline-start" />
                      Pilih Media
                    </Button>
                    {featuredMedia && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setFeaturedMediaId(null);
                          setFeaturedMedia(null);
                        }}
                      >
                        Hapus
                      </Button>
                    )}
                  </div>
                </Field>

                <Field>
                  <FieldLabel>Tags</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {tags.length === 0 ? (
                      <p className="font-mono text-xs text-muted-foreground">
                        Belum ada tag. Tambahkan dari menu Tags.
                      </p>
                    ) : (
                      tags.map((tag) => {
                        const selected = tagIds.includes(tag.id);

                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() =>
                              setTagIds((current) =>
                                selected
                                  ? current.filter((id) => id !== tag.id)
                                  : [...current, tag.id]
                              )
                            }
                          >
                            <Badge variant={selected ? "default" : "outline"}>
                              #{tag.name}
                            </Badge>
                          </button>
                        );
                      })
                    )}
                  </div>
                </Field>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <Field className="w-48">
                      <FieldLabel htmlFor="post-status">Status</FieldLabel>
                      <Select
                        value={status}
                        onValueChange={(val) => {
                          if (val) setStatus(val as PostStatus);
                        }}
                      >
                        <SelectTrigger id="post-status">
                          <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field className="w-56">
                      <FieldLabel htmlFor="post-category">Kategori</FieldLabel>
                      <Select
                        value={categoryId}
                        onValueChange={(val) => {
                          if (val) setCategoryId(val);
                        }}
                      >
                        <SelectTrigger id="post-category">
                          <SelectValue placeholder="Tanpa kategori" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="none">Tanpa kategori</SelectItem>
                            {categories.map((category) => (
                              <SelectItem
                                key={category.id}
                                value={String(category.id)}
                              >
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <Field orientation="horizontal" className="w-auto gap-3">
                    <Switch
                      id="post-featured"
                      checked={isFeatured}
                      onCheckedChange={setIsFeatured}
                    />
                    <FieldLabel htmlFor="post-featured">
                      Featured Post
                    </FieldLabel>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="flex flex-col">
              <CardHeader className="border-b py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">Markdown Editor</CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      aria-label="Heading 2"
                      onClick={() => insertSnippet("\n## ")}
                    >
                      <Heading2 />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      aria-label="Bold"
                      onClick={() => insertSnippet("**", "**")}
                    >
                      <Bold />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      aria-label="Italic"
                      onClick={() => insertSnippet("*", "*")}
                    >
                      <Italic />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      aria-label="Code block"
                      onClick={() => insertSnippet("\n```ts\n", "\n```\n")}
                    >
                      <Code />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      aria-label="Link"
                      onClick={() => insertSnippet("[", "](https://)")}
                    >
                      <LinkIcon />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      aria-label="Insert image"
                      onClick={() => setImageDialogOpen(true)}
                    >
                      <ImageIcon />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0">
                <Textarea
                  ref={textareaRef}
                  value={contentMd}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="min-h-[420px] rounded-none border-0 p-4 font-mono focus-visible:ring-0"
                  placeholder="Tulis konten Markdown di sini..."
                />
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader className="border-b py-3">
                <CardTitle className="text-base">Live Reader Preview</CardTitle>
              </CardHeader>
              <CardContent className="max-h-[480px] flex-1 overflow-y-auto p-6">
                <MarkdownRenderer content={contentMd} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent
          value="seo"
          className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-2"
        >
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>SEO Metadata</CardTitle>
                  <CardDescription>
                    Optimalkan tampilan artikel di mesin pencari dan media sosial.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={regenerateSeo}
                >
                  <RotateCcw data-icon="inline-start" />
                  Regenerate SEO
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="meta-title">Meta Title</FieldLabel>
                    <span className="font-mono text-xs text-muted-foreground">
                      {metaTitle.length}/60
                    </span>
                  </div>
                  <Input
                    id="meta-title"
                    value={metaTitle}
                    onChange={(e) => {
                      setMetaTitle(e.target.value);
                      setTouched((state) => ({ ...state, metaTitle: true }));
                    }}
                    placeholder="Judul SEO (maks ~60 karakter)"
                  />
                </Field>

                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="meta-desc">
                      Meta Description
                    </FieldLabel>
                    <span className="font-mono text-xs text-muted-foreground">
                      {metaDescription.length}/160
                    </span>
                  </div>
                  <Textarea
                    id="meta-desc"
                    value={metaDescription}
                    onChange={(e) => {
                      setMetaDescription(e.target.value);
                      setTouched((state) => ({
                        ...state,
                        metaDescription: true,
                      }));
                    }}
                    placeholder="Deskripsi SEO (maks ~160 karakter)"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="canonical-url">
                    Canonical URL (Opsional)
                  </FieldLabel>
                  <Input
                    id="canonical-url"
                    value={canonicalUrl}
                    onChange={(e) => {
                      setCanonicalUrl(e.target.value);
                      setTouched((state) => ({ ...state, canonical: true }));
                    }}
                    placeholder="https://myblog.dev/blog/..."
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="og-image">OG Image URL</FieldLabel>
                  <Input
                    id="og-image"
                    value={ogImageUrl}
                    onChange={(e) => {
                      setOgImageUrl(e.target.value);
                      setTouched((state) => ({ ...state, ogImage: true }));
                    }}
                    placeholder="http://localhost:8080/uploads/..."
                  />
                </Field>

                <Field orientation="horizontal" className="justify-between">
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor="noindex">
                      Noindex (Sembunyikan dari Google)
                    </FieldLabel>
                    <FieldDescription>
                      Aktifkan jika artikel tidak ingin diindeks crawler.
                    </FieldDescription>
                  </div>
                  <Switch
                    id="noindex"
                    checked={noindex}
                    onCheckedChange={setNoindex}
                  />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live Google SERP Preview</CardTitle>
              <CardDescription>
                Simulasi tampilan hasil pencarian Google.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border bg-white p-5 text-left text-black">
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

      <ImageInsertDialog
        open={imageDialogOpen}
        onOpenChange={setImageDialogOpen}
        onInsert={insertImage}
      />

      <FeaturedMediaPicker
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        selectedId={featuredMediaId}
        onSelect={(media) => {
          setFeaturedMediaId(media.id);
          setFeaturedMedia(media);
        }}
      />
    </div>
  );
}
