import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/public/nb-ui";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Ketentuan penggunaan konten, hak cipta artikel, dan lisensi cuplikan kode di EAST BLOG'S.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase hover:bg-[var(--nb-yellow)] hover:text-black px-2 py-1 border-2 border-transparent hover:border-[var(--nb-border)]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
      </div>

      <header className="border-[3px] sm:border-4 border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-8 shadow-[4px_4px_0_var(--nb-shadow)] sm:shadow-[8px_8px_0_var(--nb-shadow)]">
        <Badge variant="yellow" className="mb-3">
          Legal &amp; Trust
        </Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
          Terms of Use
        </h1>
        <p className="mt-3 font-mono text-xs text-[var(--nb-ink-sec)]">
          Terakhir diperbarui: Desember 2026
        </p>
      </header>

      <div className="prose-nb">
        <h2>1. Penerimaan Ketentuan</h2>
        <p>
          Dengan mengakses dan membaca tulisan di EAST BLOG&apos;S, Anda setuju
          untuk menggunakan situs ini secara wajar sesuai ketentuan yang ada.
        </p>

        <h2>2. Hak Cipta &amp; Penggunaan Konten</h2>
        <p>
          Semua tulisan editorial di blog ini adalah karya saya, kecuali jika
          disebutkan lain. Anda bebas membagikan tautan artikel atau mengutip
          sebagian isinya selama tetap mencantumkan sumber yang jelas.
        </p>

        <h2>3. Cuplikan Kode (<em>Code Snippets</em>)</h2>
        <p>
          Cuplikan kode di setiap artikel teknis boleh Anda pakai untuk belajar
          maupun proyek pribadi dan komersial. Namun, kode tersebut disediakan
          apa adanya (<em>as-is</em>) tanpa jaminan khusus.
        </p>

        <h2>4. Penafian Teknis</h2>
        <p>
          Seluruh materi di blog ini saya susun dari pengalaman kerja dan riset
          pribadi untuk berbagi catatan teknis. Saya tidak bertanggung jawab
          atas kendala atau kerugian jika Anda langsung menerapkannya di
          lingkungan produksi tanpa pengujian mandiri terlebih dahulu.
        </p>
      </div>
    </article>
  );
}
