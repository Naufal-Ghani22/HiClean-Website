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
| `/cara-kerja` | Penjelasan alur operasional end-to-end (daftar wilayah, jadwal rutin, QR warga & non-HP, timbang & nota transparan). | `app/cara-kerja/page.tsx` |
| `/keunggulan` | Penjabaran keunggulan sistem ECOVA (catatan tak bisa dimundurkan, transparansi harga, inklusif non-HP, rekap siap unduh). | `app/keunggulan/page.tsx` |
| `/paket` | Halaman skema langganan 4 paket (`Warga & Rumah`, `Komunitas & Wilayah`, `Kawasan & Properti`, `Pemda & Industri`) beserta perbandingan fitur. | `app/paket/page.tsx` |
| `/tentang` | Profil perusahaan, visi misi, gedung ECOVA, serta informasi pusat operasional di **Tulangan, Sidoarjo**. | `app/tentang/page.tsx` |
| `/mitra` | Halaman pengajuan kemitraan untuk kawasan properti, pemda, dan mitra pengumpul. | `app/mitra/page.tsx`, `komponen/muka/FormMitra.tsx` |
| `/privasi` & `/ketentuan` | Kebijakan privasi dan syarat ketentuan layanan ECOVA. | `app/privasi/page.tsx`, `app/ketentuan/page.tsx` |

---

## 3. Halaman Autentikasi (`/masuk`, `/daftar`, `/daftar/rt`)

- **Tanpa Auto-Redirect**: Klik `Masuk` atau `Daftar Akun` kini membuka halaman formulir autentikasi terlebih dahulu, tidak langsung melompat ke dashboard.
- **Tata Letak Split (`komponen/PanelPublik.tsx`)**: Visual editorial di sisi kiri dan formulir pengisian di sisi kanan, lengkap dengan tombol **Kembali ke Beranda**.
- **Tombol Demo Quick-Fill (`komponen/FormMasuk.tsx`)**: Tersedia 3 tombol pengisi otomatis akun demo (`Warga` → `juri.warga`, `Mitra Pengumpul` → `juri.pengepul`, `Pengelola Wilayah` → `juri.pengelola`, sandi `hiclean2027`) agar penguji/tim bisa masuk dengan satu klik.

---

## 4. Perombakan Dashboard Internal (`app/(aplikasi)/*`)

Seluruh antarmuka dashboard untuk 3 peran dirombak ke gaya korporat modern dengan kanvas `#f4f6fa`, kartu putih berbatas halus, dan 4 kartu metrik utama (KPI) di bagian atas:

- **Sidebar & Shell (`komponen/Navigasi.tsx`, `app/(aplikasi)/layout.tsx`, `komponen/dasar/Halaman.tsx`)**:
  - Menu dikelompokkan per kategori (`Utama`, `Operasional`, `Kepatuhan`, `Pengaturan`).
  - Tombol **Kembali ke Beranda** diletakkan di bagian paling bawah sidebar (di bawah kartu profil pengguna), tidak tercampur di grup menu fitur.
- **Dashboard Pengelola Wilayah (`app/(aplikasi)/rt/page.tsx`)**:
  - 4 KPI (`Wilayah Terdaftar`, `Partisipasi Rumah`, `Antrean Penjemputan`, `Volume Terkelola`), checklist persiapan operasional, **Agenda Penjemputan Minggu Ini**, dan **Direktori Wilayah** dengan bar persentase partisipasi.
- **Dashboard Warga (`app/(aplikasi)/warga/page.tsx`)**:
  - 4 KPI (`Jadwal Berikutnya`, `Ketepatan Petugas`, `Total Transaksi`, `Nilai Nota Terakhir`), panel status penjemputan + `Denah` terang + `TandaiBarang`, serta **Rekam Kehadiran Petugas** dan **Tarif Material Berlaku**.
- **Dashboard Mitra Pengumpul (`app/(aplikasi)/pengepul/page.tsx`)**:
  - 4 KPI (`Titik Wilayah Rute`, `Rumah Siap Jemput`, `Sudah Dilayani`, `Total Pembayaran Tunai`), **Daftar Rute Penjemputan** bernomor urut dengan tombol aksi konfirmasi tiba/menimbang, serta panel kesiapan rute.

---

## 5. Aset Visual Baru (`public/gambar/`)

Seluruh ilustrasi dan foto editorial baru disimpan di `public/gambar/` (antara lain `hero-komunitas.jpg`, `gedung-ecova.png`, `pusat-operasional-3d.png`, `kantor-ecova.jpg`, `warga-editorial.jpg`, `mitra-editorial.jpg`, `timbang-studio.jpg`, `rumah-warga.jpg`, dan lainnya).

---

## 6. Verifikasi Teknis Terakhir

- `npm run periksa` (`tsc --noEmit`): lulus tanpa error.
- Pengujian rute HTTP lokal (`/`, `/keunggulan`, `/masuk`, `/rt`, `/warga`, `/pengepul`): seluruhnya merespons `200`.
