"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        toast.error(json?.message || "Login gagal");
        return;
      }

      toast.success("Login berhasil");
      router.push("/admin");
    } catch {
      toast.error("Tidak dapat terhubung ke server autentikasi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-theme flex min-h-screen items-center justify-center bg-muted/40 p-4 text-foreground">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Badge variant="secondary" className="w-fit mb-2">
            CMS Auth (BFF HttpOnly Cookie)
          </Badge>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Lock className="h-5 w-5" />
            Admin Login
          </CardTitle>
          <CardDescription>
            Masuk untuk mengelola artikel, media, kategori, dan pengaturan SEO.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@myblog.dev"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
            </Button>

            <div className="pt-2 text-center">
              <Link
                href="/"
                className="text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
              >
                Kembali ke Public Blog
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
