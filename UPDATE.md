# Catatan Pembaruan — Branch `Update-1-Januari-2027`

Dokumen ini merangkum seluruh perubahan yang dikerjakan pada branch **`Update-1-Januari-2027`** untuk memudahkan tim memahami arah desain, struktur halaman, dan fitur terbaru.

---

## 1. Rebrand Identitas: Hi-Clean → ECOVA

- **Nama Brand & Badan Usaha**: `ECOVA` (`PT Ecova Lingkungan Nusantara`, kontak `halo@ecova.id`).
- **Logo & Favicon Baru**:
  - Logo transparan baru disimpan di `public/logo-ecova.png` dan dirender melalui `komponen/dasar/Logo.tsx`.
  - Favicon dan Apple icon diperbarui pada `app/icon.png` dan `app/apple-icon.png` (menggantikan `app/icon.svg`).
- **Bahasa Produk**: Copywriting dibuat ramah untuk pengguna umum dan skala nasional (menghindari istilah teknis IT seperti `CSV`, `RLS`, `SLA`, `ESG`, `MVP` di halaman publik, serta tidak lagi terbatas hanya pada satu kota).

---

## 2. Perombakan Halaman Publik & Navigasi

Header utama (`komponen/muka/BilahAtas.tsx`) dan footer korporat (`komponen/muka/KakiPerusahaan.tsx`) kini menghubungkan halaman-halaman publik yang masing-masing punya fokus jelas:

| Rute | Tujuan & Isi Utama | File Terkait |
|---|---|---|
| `/` | Landing page utama: Hero storytelling dengan maket 3D (`Cerita.tsx`), pratinjau alur interaktif (`CatatanInteraktif.tsx`), tampilan 3 peran (`LayarPeran.tsx`), keunggulan (`KeunggulanEcova.tsx`), paket langganan (`PaketHarga.tsx`), FAQ (`AkordeonSistem.tsx`), dan CTA penutup (`DampakBranding.tsx`). | `app/page.tsx`, `komponen/muka/*` |
