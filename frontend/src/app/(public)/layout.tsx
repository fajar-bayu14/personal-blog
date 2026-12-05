import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { PublicMotionProvider } from "@/components/public/public-motion-provider";
import { getSiteSettings } from "@/lib/api";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settingsRes = await getSiteSettings();
  const siteName = settingsRes.data?.site_name || "EAST BLOG'S";

  return (
    <PublicMotionProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader siteName={siteName} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
          {children}
        </main>
        <SiteFooter siteName={siteName} />
      </div>
    </PublicMotionProvider>
  );
}
