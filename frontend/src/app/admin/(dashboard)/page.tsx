"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FileText,
  Eye,
  FolderTree,
  Image as ImageIcon,
  Plus,
  AlertCircle,
} from "lucide-react";
import type { AdminStats } from "@/types/api";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { OverviewChart } from "@/components/admin/overview-chart";
import { AnimatedNumber } from "@/components/admin/animated-number";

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
      value: <AnimatedNumber value={stats?.total_posts ?? 0} />,
      badge: `${stats?.published_posts ?? 0} Published`,
      footer: `${stats?.draft_posts ?? 0} Draft • ${stats?.scheduled_posts ?? 0} Scheduled`,
      icon: FileText,
    },
    {
      label: "Total Views",
      value: <AnimatedNumber value={stats?.total_views ?? 0} />,
      badge: "All-time",
      footer: "Akumulasi pembaca artikel",
      icon: Eye,
    },
    {
      label: "Taxonomies",
      value: (
        <>
          <AnimatedNumber value={stats?.total_categories ?? 0} /> /{" "}
          <AnimatedNumber value={stats?.total_tags ?? 0} />
        </>
      ),
      badge: "Active",
      footer: "Kategori & Tag terdaftar",
      icon: FolderTree,
    },
    {
      label: "Media Library",
      value: <AnimatedNumber value={stats?.total_media ?? 0} />,
      badge: "WebP",
      footer: "Aset gambar teroptimasi",
      icon: ImageIcon,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan performa konten dan status CMS.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/admin/posts/new" />}>
          <Plus data-icon="inline-start" />
          Tulis Artikel
        </Button>
      </div>

      {!loading && !stats && (
        <Alert>
          <AlertCircle />
          <AlertTitle>Backend API (Port 8080) Belum Terhubung</AlertTitle>
          <AlertDescription>
            Statistik dan grafik akan otomatis terisi dari{" "}
            <code className="font-mono text-xs">
              GET http://localhost:8080/api/v1/admin/stats
            </code>{" "}
            setelah backend CodeIgniter 4 aktif dan sesi login valid.
          </AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.04 }}
              >
                <Card>
                  <CardHeader>
                    <CardDescription>{item.label}</CardDescription>
                    <CardTitle className="text-3xl font-bold tabular-nums">
                      {item.value}
                    </CardTitle>
                    <CardAction>
                      <Badge variant="outline">
                        <Icon className="mr-1 size-3" />
                        {item.badge}
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="text-xs text-muted-foreground">
                    {item.footer}
                  </CardFooter>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.14 }}
      >
        <OverviewChart isOffline={!loading && !stats} />
      </motion.div>
    </div>
  );
}
