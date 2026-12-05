import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentUser } from "@/lib/auth-server";
import { Card } from "@/components/ui/card";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUser();

  if (session.status === 401) {
    redirect("/admin/login");
  }

  if (!session.ok) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--nb-paper)] p-4">
        <Card className="max-w-md p-8 text-center">
          <h1 className="font-display text-xl font-bold mb-2">
            CMS Tidak Dapat Dihubungkan
          </h1>
          <p className="text-[var(--nb-ink-sec)]">
            Backend API belum dapat dihubungi. Coba lagi beberapa saat.
          </p>
        </Card>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
