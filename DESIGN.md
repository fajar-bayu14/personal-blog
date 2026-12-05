# Design System Specification (`DESIGN.md`)
# Read-First Neubrutalism — Personal Blog & Headless CMS

**Versi Dokumen:** 1.0  
**Tanggal:** 2026-12-05  
**Referensi Produk:** [PRD.md](file:///home/fajarrr/projects/my-blog/PRD.md)  

---

## 1. Design Philosophy & Brand Tone

Sistem desain ini menerapkan gaya **Neubrutalism** (*modern, playful, raw aesthetics, bold black outlines, flat primary colors, hard offset shadows, sharp corners*) yang diadaptasi khusus untuk **Tech Blog & Headless CMS** dengan pendekatan **Read-First & Responsive**.

### Prinsip Inti: *Read-First Neubrutalism*
1. **60-30-10 Visual Balance**:
   - **60% Canvas Tenang**: Latar belakang halaman dan area baca artikel menggunakan *Warm Paper* (`#FFFBEB`) di Light Mode dan *Deep Slate* (`#0F172A`) di Dark Mode agar mata tidak cepat lelah saat membaca artikel panjang.
   - **30% Struktur Tegas**: Garis batas solid (`3px–4px`), sudut tajam (`0px` radius), dan hierarki tipografi kontras tinggi.
   - **10% Aksen Neubrutalism**: Warna cerah (`#FFEB3B`, `#2196F3`, `#FF5252`, `#4CAF50`, `#FF9800`) digunakan secara terarah pada *Featured Card*, tombol CTA, *Tag*, *Highlight*, *Callout* artikel, dan status CMS—**bukan** sebagai latar belakang seluruh paragraf artikel.
2. **Tactile & Playful Interaction**: Elemen interaktif memiliki bayangan keras tanpa blur (*hard offset shadow*) dengan efek *press-down* saat hover dan active.
3. **Accessible by Default**: Memenuhi standar kontras **WCAG AA**, fokus keyboard terlihat jelas (`4px` ring), mendukung `prefers-reduced-motion`, dan ramah layar sentuh di perangkat mobile.

---

## 2. Color System & WCAG AA Contrast Matrix

### 2.1 Light Mode Tokens (Default)
```css
:root {
  /* Core Neubrutalism Palette */
  --nb-yellow: #FFEB3B;   /* Primary Accent / Featured Card / Highlight */
  --nb-red:    #FF5252;   /* Destructive / Alert / Hot Tag */
  --nb-blue:   #2196F3;   /* Interactive Shadow / Info / Link Accent */
  --nb-black:  #000000;   /* Borders, Shadows, Primary Text, Solid CTA */
  --nb-green:  #4CAF50;   /* Success / Published Status */
  --nb-orange: #FF9800;   /* Warning / Draft / Scheduled Status */

  /* Eye-Comfort Surfaces */
  --nb-paper:   #FFFBEB;  /* Main Page & Reading Canvas (Warm Cream) */
  --nb-surface: #FFFFFF;  /* Card / Input / Elevated Panel Surface */
  --nb-muted:   #F3ECD2;  /* Skeleton Base & Subtle Divider */
  --nb-ink:     #111827;  /* Long-form Body Text (High Contrast, Soft on Eyes) */
  --nb-ink-sec: #374151;  /* Metadata / Caption / Secondary Text */
}
```

### 2.2 Dark Mode Tokens (*Dark Neubrutalism* — `PUB-07`)
Diaktifkan melalui class `.dark` pada elemen `<html>`. Tetap mempertahankan kontras tajam dan sudut keras tanpa menyilaukan mata di ruangan gelap.
```css
.dark {
  /* Eye-Comfort Dark Surfaces */
  --nb-paper:   #0F172A;  /* Main Page & Reading Canvas (Deep Slate) */
  --nb-surface: #1E293B;  /* Card / Input / Sidebar Surface */
  --nb-muted:   #334155;  /* Skeleton Base & Subtle Divider */
  --nb-ink:     #F8FAFC;  /* Long-form Body Text */
  --nb-ink-sec: #CBD5E1;  /* Metadata / Caption */

  /* Structural Border & Shadow in Dark Mode */
  --nb-border:  #F8FAFC;  /* Crisp Light Outline on Dark Canvas */
  --nb-shadow:  #000000;  /* Deep Black Hard Offset Shadow */

  /* Accents (Tetap menggunakan teks hitam #000000 di atas fill warna) */
  --nb-yellow:  #FDE047;
  --nb-red:     #F87171;
  --nb-blue:    #38BDF8;
  --nb-green:   #4ADE80;
  --nb-orange:  #FB923C;
}
```

### 2.3 Aturan Kontras WCAG AA (Wajib Dipatuhi)
| Latar Belakang (Fill) | Warna Teks Wajib | Catatan Aksesibilitas |
| :--- | :--- | :--- |
| `--nb-paper` (`#FFFBEB`) | `#000000` / `#111827` | Lulus AAA (> 15:1) |
| `--nb-yellow` (`#FFEB3B`) | `#000000` | Lulus AAA; jangan pernah pakai teks putih |
| `--nb-blue` (`#2196F3`) | `#000000` | Putih di atas `#2196F3` gagal AA; wajib teks hitam |
| `--nb-red` (`#FF5252`) | `#000000` | Putih di atas `#FF5252` gagal AA; wajib teks hitam |
| `--nb-green` (`#4CAF50`) | `#000000` | Wajib teks hitam |
| `--nb-orange` (`#FF9800`) | `#000000` | Wajib teks hitam |
| `--nb-black` (`#000000`) | `#FFFFFF` | Satu-satunya warna fill yang menggunakan teks putih |
| Dark Surface (`#0F172A` / `#1E293B`) | `#F8FAFC` / `#CBD5E1` | Lulus AA/AAA di Dark Mode |

---

## 3. Typography Scale & Editorial Readability

Memadukan karakter *bold* **Space Grotesk** untuk elemen UI/Heading dengan kenyamanan baca **Plus Jakarta Sans** untuk paragraf artikel panjang.

### 3.1 Font Families (Google Fonts / `next/font/google`)
- **Display, Headings, Nav, Buttons, Badges**: `"Space Grotesk", system-ui, sans-serif` (weights: `400`, `700`)
- **Article Body / Long-Form Prose**: `"Plus Jakarta Sans", system-ui, sans-serif` (weights: `400`, `500`, `600`, `700`)
- **Code Blocks, Inputs, Technical Metadata**: `"JetBrains Mono", ui-monospace, monospace` (weights: `400`, `500`)

### 3.2 Type Scale & Editorial Measure
| Elemen | Font | Ukuran (Desktop / Mobile) | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **H1 (Article / Hero)** | Space Grotesk | `2.5rem–3rem` / `2rem` | `700` | `1.1` | `-0.02em` |
| **H2 (Section)** | Space Grotesk | `1.875rem` / `1.5rem` | `700` | `1.15` | `-0.02em` |
| **H3 (Subsection)** | Space Grotesk | `1.375rem` / `1.25rem` | `700` | `1.2` | `-0.01em` |
| **Body Prose (Artikel)** | Plus Jakarta Sans | `1.125rem (18px)` / `1rem (16px)` | `400` | `1.75` | `0` |
| **UI / Nav / Button** | Space Grotesk | `0.9375rem–1rem` | `700` | `1.2` | `0` |
| **Tag / Badge** | Space Grotesk | `0.875rem (14px)` | `700` | `1.2` | `0.04em` (uppercase) |
| **Inline Code / Pre** | JetBrains Mono | `0.9375rem (15px)` | `400` | `1.6` | `0` |

### 3.3 Aturan Read-First untuk Kontainer Artikel (`.prose-nb`)
- **Optimal Reading Width**: Maksimal `68ch` (`max-width: 68ch`) agar panjang baris ideal (60–75 karakter).
- **Paragraph Spacing**: `margin-bottom: 1.5rem`.
- **Clean Reading Surface**: Paragraf artikel berada langsung di atas `--nb-paper` (tanpa box shadow atau border di tiap paragraf). Border & shadow Neubrutalism hanya diterapkan pada **Header Artikel, Callout/Blockquote, Code Block, dan Kartu Navigasi**.
- **Link dalam Artikel**: Garis bawah tebal `2px solid var(--nb-blue)` dengan hover highlight `--nb-yellow` (teks tetap `#000000` di light mode).

---

## 4. Borders, Shadows, Elevation & Motion

### 4.1 Geometry & Elevation Tokens
- **Corner Radius**: `0px` (`rounded-none`) di seluruh komponen (card, button, input, badge, dialog, skeleton).
- **Border Width**:
  - Desktop (`>= 640px`): `4px solid var(--nb-black)` (di Dark Mode: `3px solid var(--nb-border)`).
  - Mobile (`< 640px`): `3px solid var(--nb-black)` agar proporsional di layar kecil.
- **Hard Offset Shadows (No Blur)**:
  - `--shadow-sm`: `4px 4px 0 var(--nb-black)` (tombol, input aktif, badge interaktif)
  - `--shadow-md`: `6px 6px 0 var(--nb-black)` (hover state, dropdown, modal kecil)
  - `--shadow-lg`: `8px 8px 0 var(--nb-black)` (card utama, featured post, dialog)
  - *Mobile Adjustment*: Card utama di mobile menggunakan `4px 4px 0` untuk mencegah *horizontal overflow*.

### 4.2 Motion & Press-Down States
```css
.nb-interactive {
  transition: transform 100ms ease, box-shadow 100ms ease;
}

.nb-interactive:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 var(--nb-blue);
}

.nb-interactive:active {
  transform: translate(4px, 4px);
  box-shadow: 0 0 0 var(--nb-blue);
}

@media (prefers-reduced-motion: reduce) {
  .nb-interactive,
  .button {
    transition: none;
    transform: none !important;
  }
}
```

---

## 5. Responsive Breakpoints & Layout Architecture

| Breakpoint | Lebar Layar | Grid Public Blog | Layout Article Detail | Layout CMS Dashboard (`shadcn/ui`) |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile** | `< 640px` | 1 kolom, padding `1rem`, shadow `4px` | Single column, **TOC collapsible** di atas artikel | Drawer sidebar (hamburger), tabel scroll horizontal / card list |
| **Tablet** | `640px–1023px` | 2 kolom card grid, padding `1.5rem` | Single column (`68ch` centered), TOC collapsible | Collapsible icon sidebar + main content |
| **Desktop** | `>= 1024px` | 3 kolom feed + 1 *Featured Hero* full-width | 2 kolom: Konten (`68ch`) + **Sticky TOC Sidebar** (`260px`) | Fixed sidebar (`260px`, border kanan `4px`) + workspace |

- **Touch Target Minimum**: Semua tombol, link navigasi, dan icon-only button minimal `44×44px` di perangkat sentuh.

---

## 6. Component Specifications & `shadcn/ui` Mapping

Seluruh komponen di `frontend/` (baik Public Blog maupun CMS Dashboard) menggunakan class dasar berikut atau dipetakan ke komponen `shadcn/ui` agar konsisten tanpa *structural selector* yang rapuh.

### 6.1 Reference Core Classes
```css
/* Card (Default & Variants) */
.card {
  padding: 1.5rem;
  border: 4px solid var(--nb-black);
  border-radius: 0;
  background: var(--nb-surface); /* #FFFFFF atau #FFEB3B untuk Featured Card */
  box-shadow: 8px 8px 0 var(--nb-black);
}

.card-featured {
  background: var(--nb-yellow);
  color: var(--nb-black);
}

/* Tag / Category Badge */
.tag {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: var(--nb-black);
  color: #FFFFFF;
  font-family: "Space Grotesk", sans-serif;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
}

/* Inline Highlight */
.highlight {
  padding: 0 0.5rem;
  background: var(--nb-yellow);
  color: var(--nb-black);
}

/* Button & Input */
.button,
.input {
  padding: 0.75rem 1.5rem;
  border: 4px solid var(--nb-black);
  border-radius: 0;
  font-weight: 700;
}

.button {
  font-family: "Space Grotesk", sans-serif;
  background: var(--nb-black);
  color: #FFFFFF;
  box-shadow: 4px 4px 0 var(--nb-blue);
  transition: transform 100ms ease, box-shadow 100ms ease;
}

.button:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 var(--nb-blue);
}

.button:active {
  transform: translate(4px, 4px);
  box-shadow: 0 0 0 var(--nb-blue);
}

.button:focus-visible,
.input:focus-visible {
  outline: 4px solid var(--nb-black);
  outline-offset: 4px;
}

.input {
  background: #FFFFFF;
  color: var(--nb-black);
  font-family: "JetBrains Mono", ui-monospace, monospace;
}
```

### 6.2 Pemetaan ke Komponen `shadcn/ui` (CMS Dashboard & Public UI)
| Komponen `shadcn/ui` | Penyesuaian Gaya Neubrutalism |
| :--- | :--- |
| **`Button`** | `rounded-none border-[3px] sm:border-4 border-black font-bold`. Varian: `default` (Hitam + shadow biru), `accent` (`--nb-yellow` + teks hitam + shadow hitam), `destructive` (`--nb-red` + teks hitam + shadow hitam), `outline` (`--nb-surface` + shadow hitam). |
| **`Card`** | `rounded-none border-[3px] sm:border-4 border-black bg-[var(--nb-surface)] shadow-[4px_4px_0_#000] sm:shadow-[8px_8px_0_#000]`. |
| **`Input` & `Textarea`** | `rounded-none border-[3px] sm:border-4 border-black bg-white font-mono focus-visible:outline-4 focus-visible:outline-black focus-visible:outline-offset-4`. |
| **`Badge`** | `rounded-none border-2 border-black font-bold uppercase text-xs px-2.5 py-1`. Status CMS: `Published` (`--nb-green`), `Draft` (`--nb-orange`), `Scheduled` (`--nb-blue`), seluruhnya teks `#000000`. |
| **`Table` (CMS Posts)** | Border luar `4px solid black`, header baris latar `--nb-yellow` teks hitam tebal, garis antar baris `2px solid black`, hover row `--nb-paper`. |
| **`Dialog` / `Sheet`** | `rounded-none border-4 border-black shadow-[8px_8px_0_#000] bg-[var(--nb-paper)]`. |
| **`Skeleton`** (Wajib `PRD.md`) | `rounded-none border-[3px] border-black bg-[var(--nb-muted)] animate-pulse`. Bentuk dan tinggi **harus identik** dengan komponen asli (Article Card, Table Row, TOC, Related Posts) untuk menjaga `CLS < 0.05`. |

### 6.3 Article Callout & Code Block
- **Callout (`Note` / `Tip` / `Warning`)**: `border-4 border-black rounded-none p-4 shadow-[4px_4px_0_#000]` dengan latar `--nb-yellow` (Tip), `--nb-blue` (Note), atau `--nb-orange` (Warning) dan teks `#000000`.
- **Code Block (`<pre>`)**: `border-4 border-black rounded-none bg-[#111827] text-[#F8FAFC] p-4 shadow-[6px_6px_0_var(--nb-blue)] font-mono text-[15px] overflow-x-auto`. Tombol *Copy* di pojok kanan atas wajib memiliki `aria-label="Salin kode"`.

---

## 7. Accessibility Checklist (WCAG AA)

1. **Focus States**: Setiap elemen interaktif (`.button`, `.input`, link, card link, theme toggle) wajib mempertahankan `outline: 4px solid var(--nb-black); outline-offset: 4px` (di Dark Mode: `outline-color: var(--nb-yellow)`).
2. **Icon-Only Controls**: Tombol *Theme Toggle*, *Search Trigger*, *Copy Code*, *Mobile Menu*, dan *Delete Media* wajib memiliki atribut `aria-label` yang deskriptif.
3. **Reduced Motion**: Semua animasi `transform` dan `animate-pulse` pada skeleton dinonaktifkan atau diperlambat saat `@media (prefers-reduced-motion: reduce)` aktif.
4. **Semantic HTML**: Satu `<h1>` per halaman, urutan heading berjenjang (`h1 -> h2 -> h3`) agar *Table of Contents* dan *screen reader* bekerja akurat.

---

## 8. Global CSS Starter (`frontend/src/app/globals.css`)

Snippet siap pakai saat fase implementasi Next.js + Tailwind CSS + `shadcn/ui`:
```css
:root {
  --radius: 0px;
  --nb-yellow: #FFEB3B;
  --nb-red: #FF5252;
  --nb-blue: #2196F3;
  --nb-black: #000000;
  --nb-green: #4CAF50;
  --nb-orange: #FF9800;
  --nb-paper: #FFFBEB;
  --nb-surface: #FFFFFF;
  --nb-muted: #F3ECD2;
  --nb-ink: #111827;
}

.dark {
  --nb-paper: #0F172A;
  --nb-surface: #1E293B;
  --nb-muted: #334155;
  --nb-ink: #F8FAFC;
  --nb-yellow: #FDE047;
  --nb-red: #F87171;
  --nb-blue: #38BDF8;
  --nb-green: #4ADE80;
  --nb-orange: #FB923C;
}

body {
  background: var(--nb-paper);
  color: var(--nb-ink);
  font-family: var(--font-plus-jakarta), system-ui, sans-serif;
}

h1, h2, h3, h4 {
  font-family: var(--font-space-grotesk), system-ui, sans-serif;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}
```
