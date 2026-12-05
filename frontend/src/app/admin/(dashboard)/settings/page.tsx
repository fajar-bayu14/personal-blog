"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import type { SiteSettings } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminSettingsPage() {
  const [form, setForm] = React.useState<SiteSettings>({
    site_name: "EAST BLOG'S",
    site_tagline: "Catatan seputar software engineering, arsitektur web, dan teknologi.",
    site_description: "",
    default_og_image: "",
    author_name: "",
    author_bio: "",
    author_email: "",
    author_contact: "",
    social_github: "",
    social_twitter: "",
    social_linkedin: "",
  });
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/proxy/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && json.data) {
          setForm((prev) => ({ ...prev, ...json.data }));
        }
      })
      .catch(() => null);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/proxy/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Pengaturan situs disimpan");
      } else {
        toast.error("Gagal menyimpan (pastikan backend port 8080 aktif)");
      }
    } catch {
      toast.error("Backend port 8080 tidak terjangkau");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Site &amp; SEO Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Konfigurasi identitas situs, metadata SEO default, dan profil penulis.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Identitas Blog &amp; Metadata Default</CardTitle>
            <CardDescription>
              Informasi ini tampil di halaman utama dan metadata OpenGraph default.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="site-name">Site Name</FieldLabel>
                <Input
                  id="site-name"
                  value={form.site_name}
                  onChange={(e) =>
                    setForm({ ...form, site_name: e.target.value })
                  }
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="site-tagline">Tagline</FieldLabel>
                <Input
                  id="site-tagline"
                  value={form.site_tagline}
                  onChange={(e) =>
                    setForm({ ...form, site_tagline: e.target.value })
                  }
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="site-desc">
                  Default Meta Description
                </FieldLabel>
                <Textarea
                  id="site-desc"
                  value={form.site_description}
                  onChange={(e) =>
                    setForm({ ...form, site_description: e.target.value })
                  }
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="og-img">Default OG Image URL</FieldLabel>
                <Input
                  id="og-img"
                  value={form.default_og_image ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, default_og_image: e.target.value })
                  }
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Author Profile &amp; Social Links</CardTitle>
            <CardDescription>
              Ditampilkan pada bagian intro penulis di Homepage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="author-name">Author Name</FieldLabel>
                <Input
                  id="author-name"
                  value={form.author_name ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, author_name: e.target.value })
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="author-bio">Author Bio</FieldLabel>
                <Textarea
                  id="author-bio"
                  value={form.author_bio ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, author_bio: e.target.value })
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="author-email">Email Penulis</FieldLabel>
                  <Input
                    id="author-email"
                    type="email"
                    value={form.author_email ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, author_email: e.target.value })
                    }
                    placeholder="hello@eastblogs.dev"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="author-contact">
                    Kontak Lainnya (Telegram / WhatsApp / Web)
                  </FieldLabel>
                  <Input
                    id="author-contact"
                    value={form.author_contact ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, author_contact: e.target.value })
                    }
                    placeholder="https://t.me/username atau +62..."
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="gh">GitHub URL</FieldLabel>
                  <Input
                    id="gh"
                    value={form.social_github ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, social_github: e.target.value })
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="tw">Twitter/X URL</FieldLabel>
                  <Input
                    id="tw"
                    value={form.social_twitter ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, social_twitter: e.target.value })
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="li">LinkedIn URL</FieldLabel>
                  <Input
                    id="li"
                    value={form.social_linkedin ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, social_linkedin: e.target.value })
                    }
                  />
                </Field>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <div>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Save data-icon="inline-start" />
            )}
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
