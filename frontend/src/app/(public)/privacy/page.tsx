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
        <h2>1. Informasi yang Saya Kumpulkan</h2>
        <p>
          EAST BLOG&apos;S adalah blog personal, jadi saya berusaha menjaga
          privasi pembaca sesederhana mungkin. Situs ini tidak memasang iklan
          pihak ketiga maupun skrip pelacakan lintas situs. Data yang diproses
          hanya sebatas yang dibutuhkan agar Anda bisa membaca artikel, memberi
          like, dan mengirim komentar.
        </p>

        <h2>2. Penghitung Pembaca, Like &amp; Log Server</h2>
        <p>
          Untuk melihat artikel mana yang paling banyak dibaca, sistem mencatat
          jumlah kunjungan secara agregat (<code>views_count</code>) dengan
          pembatasan frekuensi sementara berdasarkan IP/sesi. Fitur like
          disimpan dalam bentuk hash pembaca, bukan profil pribadi—saya tidak
          menyimpan alamat IP mentah untuk like, melainkan hash berkunci.
        </p>

        <h2>3. Komentar</h2>
        <p>
          Saat Anda mengirim komentar, sistem menyimpan nama, email (opsional
          dan tidak pernah ditampilkan ke publik), isi komentar, serta hash IP
          dan user-agent untuk mencegah spam. Setiap komentar berstatus pending
          hingga saya setujui, dan komentar yang sudah tayang dapat dihapus
          kapan saja melalui moderasi.
        </p>

        <h2>4. Preferensi Tampilan (Local Storage)</h2>
        <p>
          Pilihan tema (<em>Light Mode</em> atau <em>Dark Mode</em>) disimpan
          secara lokal di browser Anda agar tampilan tetap konsisten saat
          berkunjung kembali. Cookie sesi admin hanya dipakai untuk masuk ke CMS
          dan tidak digunakan untuk pembaca biasa.
        </p>

        <h2>5. Penyimpanan &amp; Penghapusan Data</h2>
        <p>
          Komentar dan hash pembaca disimpan selama dibutuhkan untuk operasional
          blog dan moderasi. Jika Anda ingin menghapus komentar atau data
          terkait, silakan hubungi saya lewat halaman{" "}
          <Link href="/about">About Me</Link>.
        </p>

        <h2>6. Tautan Eksternal</h2>
        <p>
          Beberapa tulisan menyertakan tautan ke repositori kode atau referensi
          di luar situs ini. Pastikan Anda juga membaca kebijakan privasi
          masing-masing situs tersebut saat mengunjunginya.
        </p>

        <h2>7. Kontak</h2>
        <p>
          Kalau ada pertanyaan seputar kebijakan privasi ini, Anda bisa langsung
          menghubungi saya melalui halaman <Link href="/about">About Me</Link>.
        </p>
      </div>
    </article>
  );
}
