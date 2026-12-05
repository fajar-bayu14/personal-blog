import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/public/nb-ui";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Kebijakan privasi EAST BLOG'S mengenai pengelolaan data pengunjung, preferensi tema, dan statistik baca.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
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
        <Badge variant="blue" className="mb-3">
          Legal &amp; Trust
        </Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-3 font-mono text-xs text-[var(--nb-ink-sec)]">
          Terakhir diperbarui: Desember 2026
        </p>
      </header>

      <div className="prose-nb">
        <h2>1. Informasi yang Kami Kumpulkan</h2>
        <p>
          EAST BLOG&apos;S dirancang sebagai blog personal yang mengutamakan
          privasi pembaca. Kami tidak menampilkan iklan pihak ketiga dan tidak
          menjalankan skrip pelacakan lintas situs. Data yang kami proses hanya
          yang diperlukan untuk membaca, memberi like, dan mengirim komentar.
        </p>

        <h2>2. Penghitung Pembaca, Like &amp; Log Server</h2>
        <p>
          Untuk mengetahui artikel yang paling bermanfaat, sistem mencatat jumlah
          pembaca secara agregat (<code>views_count</code>) dengan pembatasan
          frekuensi sementara berdasarkan alamat IP/sesi. Like disimpan sebagai
          hash pembaca, bukan profil pribadi. Kami tidak menyimpan alamat IP
          mentah untuk like; yang tersimpan adalah hash berkunci.
        </p>

        <h2>3. Komentar</h2>
        <p>
          Saat mengirim komentar, kami menyimpan nama, email (opsional dan tidak
          pernah ditampilkan publik), isi komentar, serta hash IP dan user-agent
          untuk pembatasan spam. Semua komentar berstatus pending sampai
          disetujui. Komentar yang disetujui dapat dihapus kapan saja melalui
          moderasi; email komentar tidak dipublikasikan.
        </p>

        <h2>4. Preferensi Tampilan (Local Storage)</h2>
        <p>
          Pilihan tema (<em>Light Mode</em> / <em>Dark Mode</em>) disimpan secara
          lokal di browser Anda agar kenyamanan membaca tetap terjaga pada
          kunjungan berikutnya. Cookie sesi admin hanya digunakan untuk login CMS
          dan tidak berlaku bagi pembaca biasa.
        </p>

        <h2>5. Retensi &amp; Penghapusan</h2>
        <p>
          Komentar dan hash pembaca disimpan selama diperlukan untuk operasional
          blog dan moderasi. Anda dapat meminta penghapusan komentar atau data
          terkait dengan menghubungi penulis melalui halaman{" "}
          <Link href="/about">About Me</Link>.
        </p>

        <h2>6. Tautan Eksternal</h2>
        <p>
          Beberapa artikel dapat memuat tautan ke repositori kode atau referensi
          eksternal. Kami menyarankan Anda meninjau kebijakan privasi masing-masing
          situs tujuan saat mengunjunginya.
        </p>

        <h2>7. Kontak</h2>
        <p>
          Jika Anda memiliki pertanyaan terkait kebijakan privasi ini, silakan
          hubungi penulis melalui halaman <Link href="/about">About Me</Link>.
        </p>
      </div>
    </article>
  );
}
