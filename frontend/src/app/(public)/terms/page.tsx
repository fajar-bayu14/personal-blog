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
          Dengan mengakses dan membaca konten di EAST BLOG&apos;S, Anda setuju
          untuk menggunakan situs ini secara wajar sesuai ketentuan yang berlaku.
        </p>

        <h2>2. Hak Cipta &amp; Penggunaan Konten</h2>
        <p>
          Seluruh tulisan editorial di blog ini merupakan karya penulis kecuali
          dinyatakan lain. Anda diperbolehkan membagikan tautan artikel atau
          mengutip sebagian isi dengan mencantumkan sumber yang jelas.
        </p>

        <h2>3. Cuplikan Kode (*Code Snippets*)</h2>
        <p>
          Cuplikan kode yang dibagikan pada artikel teknis dapat Anda gunakan
          untuk keperluan belajar maupun proyek pribadi/komersial, namun
          disediakan apa adanya (*as-is*) tanpa jaminan tertentu.
        </p>

        <h2>4. Disclaimer Teknis</h2>
        <p>
          Seluruh materi di blog ini disusun berdasarkan pengalaman dan riset
          penulis untuk tujuan berbagi informasi. Penulis tidak bertanggung jawab
          atas kerugian yang timbul dari penerapan langsung di lingkungan
          produksi tanpa pengujian mandiri.
        </p>
      </div>
    </article>
  );
}
