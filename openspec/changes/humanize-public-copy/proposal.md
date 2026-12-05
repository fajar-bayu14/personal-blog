# Proposal

## Why

Teks pada beberapa halaman publik statis (`/about`, `/privacy`, `/terms`) serta elemen copy statis di `/` dan `/search` masih terasa kaku, berpola klise khas keluaran AI, inkonsisten dalam sudut pandang sapaan ("Kami" vs "Saya"), memiliki bug markup literal (`*Code Snippets*`, `*as-is*`), dan membocorkan detail teknis internal (`port 8080`, `CodeIgniter 4`) kepada pembaca umum. Perubahan ini merapikan seluruh copy tersebut menggunakan kaidah `humanizer-id` agar lebih natural, konsisten memakai sudut pandang personal ("Saya"), dan nyaman dibaca layaknya blog personal berbahasa Indonesia yang baik.

## What Changes

- Menyesuaikan teks halaman `/about` (fallback `authorBio` dan bagian *"Mengapa EAST BLOG'S Dibangun?"*) agar lebih lugas, personal, dan bebas dari pola kalimat klise AI.
- Menyesuaikan teks halaman `/privacy` agar konsisten menggunakan sudut pandang **"Saya"** (menggantikan *"Kami"*), meluweskan kalimat terjemahan kaku, serta tetap mempertahankan keakuratan fakta teknis (`views_count`, hash like, moderasi komentar, `localStorage`).
- Menyesuaikan teks halaman `/terms` untuk memperbaiki tanda bintang Markdown literal (`*Code Snippets*` dan `*as-is*`) menjadi elemen HTML `<em>` yang semestinya serta merapikan kalimat ketentuan agar lebih natural.
- Merapikan fallback `site_tagline` pada halaman beranda (`/`) agar bebas dari pola *em-dash* khas AI.
- Mengubah pesan status offline pada halaman `/search` agar ramah bagi pengunjung umum dan tidak mengekspos detail implementasi internal (`port 8080`, `CodeIgniter 4`).

## Capabilities

### New Capabilities
- `public-editorial-copy`: Standar copywriting bahasa Indonesia yang natural, bersudut pandang personal ("Saya"), bebas markup literal, dan ramah pembaca pada halaman publik statis serta pesan UI publik.

### Modified Capabilities
<!-- Tidak ada capability eksisting yang berubah -->

## Impact

- `frontend/src/app/(public)/about/page.tsx`
- `frontend/src/app/(public)/privacy/page.tsx`
- `frontend/src/app/(public)/terms/page.tsx`
- `frontend/src/app/(public)/page.tsx`
- `frontend/src/app/(public)/search/page.tsx`
- Tidak ada perubahan pada API backend, skema database, maupun kontrak data.
