"use client";

import * as React from "react";
import Link from "next/link";
import { FileText, Eye, FolderTree, Image as ImageIcon, Plus } from "lucide-react";
import type { AdminStats } from "@/types/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminOverviewPage() {
  const [stats, setStats] = React.useState<AdminStats | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/proxy/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && json.data) {
          setStats(json.data);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: "Total Articles",
      value: stats?.total_posts ?? 0,
      sub: `${stats?.published_posts ?? 0} Published • ${stats?.draft_posts ?? 0} Draft`,
      icon: FileText,
    },
    {
      label: "Total Views",
      value: (stats?.total_views ?? 0).toLocaleString(),
      sub: "All-time article reads",
      icon: Eye,
    },
    {
      label: "Categories & Tags",
      value: `${stats?.total_categories ?? 0} / ${stats?.total_tags ?? 0}`,
      sub: "Taxonomies configured",
      icon: FolderTree,
    },
    {
      label: "Media Files",
      value: stats?.total_media ?? 0,
      sub: "WebP optimized assets",
      icon: ImageIcon,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan performa konten dan status CMS.
          </p>
        </div>
        <Link href="/admin/posts/new">
          <Button>
            <Plus className="h-4 w-4" />
            Tulis Artikel
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{item.label}</Badge>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight">{item.value}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{item.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {!loading && !stats && (
        <Card className="p-6">
          <CardTitle className="mb-2 text-lg">
            Backend API (Port 8080) Belum Terhubung
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Statistik akan otomatis terisi dari{" "}
            <code className="font-mono">GET http://localhost:8080/api/v1/admin/stats</code>{" "}
            setelah backend CodeIgniter 4 siap dan Anda login.
          </p>
        </Card>
      )}
    </div>
  );
}
