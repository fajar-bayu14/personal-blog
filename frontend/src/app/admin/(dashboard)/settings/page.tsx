"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import type { SiteSettings } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminSettingsPage() {
  const [form, setForm] = React.useState<SiteSettings>({
    site_name: "My Blog",
    site_tagline: "Personal Tech Blog & Engineering Notes",
    site_description: "",
    default_og_image: "",
    author_name: "",
    author_bio: "",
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
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Site &amp; SEO Settings</h1>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Identitas Blog &amp; Metadata Default</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="site-name">Site Name</Label>
              <Input
                id="site-name"
                value={form.site_name}
                onChange={(e) => setForm({ ...form, site_name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="site-tagline">Tagline</Label>
              <Input
                id="site-tagline"
                value={form.site_tagline}
                onChange={(e) => setForm({ ...form, site_tagline: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="site-desc">Default Meta Description</Label>
              <Textarea
                id="site-desc"
                value={form.site_description}
                onChange={(e) =>
                  setForm({ ...form, site_description: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="og-img">Default OG Image URL</Label>
              <Input
                id="og-img"
                value={form.default_og_image ?? ""}
                onChange={(e) =>
                  setForm({ ...form, default_og_image: e.target.value })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Author Profile &amp; Social Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="author-name">Author Name</Label>
              <Input
                id="author-name"
                value={form.author_name ?? ""}
                onChange={(e) => setForm({ ...form, author_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="author-bio">Author Bio</Label>
              <Textarea
                id="author-bio"
                value={form.author_bio ?? ""}
                onChange={(e) => setForm({ ...form, author_bio: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="gh">GitHub URL</Label>
                <Input
                  id="gh"
                  value={form.social_github ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, social_github: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tw">Twitter/X URL</Label>
                <Input
                  id="tw"
                  value={form.social_twitter ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, social_twitter: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="li">LinkedIn URL</Label>
                <Input
                  id="li"
                  value={form.social_linkedin ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, social_linkedin: e.target.value })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" variant="accent" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </Button>
      </form>
    </div>
  );
}
