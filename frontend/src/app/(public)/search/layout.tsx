import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cari Artikel",
  description: "Cari artikel berdasarkan judul, ringkasan, atau isi.",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
