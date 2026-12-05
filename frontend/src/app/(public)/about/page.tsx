import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ArrowLeft, ExternalLink } from "lucide-react";
import { getSiteSettings } from "@/lib/api";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/public/nb-ui";

export const metadata: Metadata = {
  title: "About Me",
  description:
    "Mengenal penulis di balik EAST BLOG'S, tujuan membangun blog ini, serta informasi kontak dan media sosial.",
  alternates: {
    canonical: "/about",
  },
};

export default async function AboutPage() {
  const settingsRes = await getSiteSettings();
  const settings = settingsRes.data;

  const siteName = settings?.site_name || "EAST BLOG'S";
  const authorName = settings?.author_name || "Penulis EAST BLOG'S";
  const authorBio =
    settings?.author_bio ||
    "Software engineer dan penulis yang gemar mendokumentasikan catatan teknis, arsitektur web, serta pembelajaran seputar pengembangan aplikasi modern.";
  const authorEmail = settings?.author_email || null;
  const authorContact = settings?.author_contact || null;

  const socials = [
    { label: "GitHub", url: settings?.social_github },
    { label: "Twitter / X", url: settings?.social_twitter },
    { label: "LinkedIn", url: settings?.social_linkedin },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: authorName,
      description: authorBio,
      ...(authorEmail ? { email: authorEmail } : {}),
      sameAs: socials.map((s) => s.url),
    },
  };

  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase hover:bg-[var(--nb-yellow)] hover:text-black px-2 py-1 border-2 border-transparent hover:border-[var(--nb-border)]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
      </div>

      {/* Header & Author Card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 border-[3px] sm:border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[4px_4px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)]">
          <Badge variant="yellow" className="mb-3">
            About Me
          </Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            {authorName}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--nb-ink-sec)] leading-relaxed">
            {authorBio}
          </p>

          <div className="prose-nb mt-8">
            <h2>Mengapa {siteName} Dibangun?</h2>
            <p>
              {siteName} hadir sebagai ruang catatan terbuka untuk membagikan
              informasi teknis, eksperimen arsitektur perangkat lunak, dan
              pengalaman nyata saat membangun aplikasi web yang cepat serta
              nyaman dibaca.
            </p>
            <p>
              Harapannya, tulisan-tulisan di sini bisa membantu pembaca
              memecahkan masalah teknis sehari-hari sekaligus mengenal lebih
              dekat cara berpikir dan pendekatan yang saya gunakan dalam berkarya.
            </p>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <Card featured>
            <CardHeader>
              <Badge variant="default" className="w-fit mb-2">
                Kontak &amp; Jejaring
              </Badge>
              <CardTitle>Hubungi Saya</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {authorEmail && (
                <a
                  href={`mailto:${authorEmail}`}
                  className="flex items-center gap-2.5 border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 py-2.5 font-mono text-xs font-bold text-[var(--nb-ink)] shadow-[3px_3px_0_var(--nb-shadow)] hover:bg-[var(--nb-paper)]"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">{authorEmail}</span>
                </a>
              )}

              {authorContact && (
                <div className="flex items-center gap-2.5 border-[3px] border-[var(--nb-border)] bg-[var(--nb-surface)] px-3.5 py-2.5 font-mono text-xs font-bold text-[var(--nb-ink)] shadow-[3px_3px_0_var(--nb-shadow)]">
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span className="truncate">{authorContact}</span>
                </div>
              )}

              {socials.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socials.map((item) => (
                    <Link
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border-2 border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 py-1.5 font-display text-xs font-bold uppercase text-[var(--nb-ink)] hover:bg-[var(--nb-black)] hover:text-white transition-colors"
                    >
                      {item.label}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              )}

              {!authorEmail && !authorContact && socials.length === 0 && (
                <p className="font-mono text-xs text-[var(--nb-ink-sec)]">
                  Kontak belum diatur.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </section>
    </div>
  );
}
