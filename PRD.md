# Product Requirements Document (PRD) ECOVA

## 1. Ringkasan Produk

**ECOVA** adalah platform operasional penjemputan material daur ulang terjadwal untuk tingkat lingkungan hunian (RT/RW, perumahan, klaster), mitra pengumpul lapangan, hingga pengelola kawasan dan instansi daerah.

### Masalah yang Diselesaikan
1. **Jadwal pengumpul tidak pasti**: Warga sering tidak tahu kapan pengumpul lewat sehingga material terbuang ke tempat sampah biasa.
2. **Rute pengumpul tidak efisien**: Pengumpul keliling gang/klaster kosong tanpa kepastian rumah mana yang punya barang.
3. **Catatan manual & rawan selisih**: Tidak ada histori kedatangan, perubahan harga, atau nota digital yang sama-sama bisa dicek warga dan pengelola.
4. **Warga tanpa ponsel tersisih**: Warga lansia atau tanpa smartphone sulit ikut program daur ulang berbasis aplikasi.

### Solusi Inti ECOVA
Menetapkan **satu hari jemput rutin yang pasti per wilayah**, mencatat kedatangan pengumpul secara real-time di server, menampilkan tarif per kg secara terbuka sebelum penimbangan, dan menyatukan catatan yang sama untuk **Warga**, **Mitra Pengumpul**, dan **Pengelola Wilayah**.

---

## 2. Peran Pengguna & Kebutuhan Fungsional

| Peran | Tujuan Utama | Fitur Wajib |
|---|---|---|
| **Warga / Penghuni** (`warga`) | Mengetahui jadwal pasti, menyiapkan barang, dan menyimpan nota tunai. | - Melihat jadwal jemput berikutnya & status petugas di peta rute.<br>- Menandai perkiraan jumlah kantong & jenis barang (atau menandai kosong) sebelum batas waktu.<br>- Melihat daftar tarif per kg yang ditetapkan pengumpul.<br>- Melihat riwayat kehadiran petugas (datang, diganti, atau tidak datang).<br>- Membuka arsip nota digital, menyetujuinya, atau melaporkan selisih jika berat/harga/uang tidak sesuai.<br>- Meminta bantu angkat, menitipkan barang ke rumah tetangga, dan menyedekahkan sebagian hasil ke kas gang. |
| **Mitra Pengumpul** (`pengepul`) | Memaksimalkan muatan per rute tanpa membuang waktu di jalan kosong. | - Melihat daftar rute harian beserta jumlah rumah & estimasi kantong siap jemput.<br>- Menekan tombol **Tiba** saat sampai di lokasi (tercatat otomatis oleh waktu server).<br>- Menimbang beberapa jenis material sekaligus; total rupiah dihitung otomatis.<br>- Mencatat transaksi rumah warga **tanpa akun/HP** berdasarkan nomor rumah.<br>- Mengatur tarif harga per kg dan melaporkan jika berhalangan berangkat.<br>- Memastikan datang sebelum berangkat, melewati rumah beserta alasannya, dan membuka navigasi ke gang.<br>- Melihat rekap muatan & total pembayaran tunai. |
| **Pengelola Wilayah** (`pengelola`) | Menertibkan jadwal wilayah dan memantau partisipasi serta kepatuhan. | - Menambah wilayah/gang beserta rentang nomor rumah dan kode gabung warga.<br>- Memasang jadwal rutin (hari & jam) serta menunjuk mitra pengumpul tetap.<br>- Menunjuk petugas pengganti jika pengumpul tetap berhalangan.<br>- Membagikan pesan pengingat dan poster QR pendaftaran warga.<br>- Meninjau serta menanggapi laporan selisih nota dari warga.<br>- Memantau rute yang sedang berjalan di peta.<br>- Mencatat kas gang dan menulis pengumuman.<br>- Mengunduh rekap riwayat penjemputan & tonase. |

---

## 3. Skema Paket & Model Bisnis

Model monetisasi ECOVA dirancang agar partisipasi warga tetap gratis sementara operasional berkelanjutan:

| Paket | Harga | Target Segmen | Cakupan Utama |
|---|---|---|---|
| **Warga & Rumah** | `Rp0` (Gratis) | Penghuni rumah tangga | Lihat jadwal mingguan, tandai barang dari rumah, simpan nota & berat barang yang terjual. |
| **Komunitas & Wilayah** | `Rp0` *(Gratis untuk RT/RW, didukung mitra offtaker)* | Pengelola RT/RW & komunitas hunian | Prioritas rute cerdas & penunjukan pengganti, poster QR wilayah, pencatatan non-HP & unduh tabel. |
| **Kawasan & Properti** | `Rp690rb / kawasan / bulan` *(Hingga 10 klaster)* | Developer perumahan, apartemen, kawasan komersial | Dashboard pantau lintas klaster, kalkulasi pengurangan emisi CO2e & hemat TPA, verifikasi kedatangan petugas. |
| **Pemda & Industri** | `Kustom` *(Kontrak tahunan)* | Dinas Lingkungan Hidup & industri daur ulang | Proyeksi pasokan material terpilah mingguan untuk offtaker, agregasi pengurangan emisi & beban TPA, pendampingan penuh. |

Paket Kawasan dan Pemda belum bisa dipakai di aplikasi. Di halaman `/paket`, fitur yang belum dibangun ditandai "Menyusul". Angka pengurangan emisi baru boleh ditampilkan setelah ada rumus dan sumber yang bisa diperiksa.

---

## 4. Alur Mode Contoh & Akun Demo

Untuk keperluan presentasi, pengujian, dan penjurian tanpa perlu registrasi manual:

- **Ruang Contoh (`/coba`)**: Setiap pengunjung dapat memilih peran dan mencoba simulasi lingkungan lengkap dengan bilah pengatur waktu (`BilahContoh.tsx`) untuk memajukan simulasi dari hari sebelum jemput ke hari penjemputan.
- **Akun Demo di `/masuk`** (tersedia tombol pengisi otomatis di `FormMasuk.tsx`):
  - **Warga**: `juri.warga` / `hiclean2027`
  - **Mitra Pengumpul**: `juri.pengepul` / `hiclean2027`
  - **Pengelola Wilayah**: `juri.pengelola` / `hiclean2027`

---

## 5. Kebutuhan Non-Fungsional & Keamanan

1. **Integritas Waktu & Transaksi**: Jam tiba dicatat server dan tidak dapat dimundurkan; total nota divalidasi di level database terhadap rincian berat × harga; nota terkunci setelah kunjungan wilayah selesai.
2. **Isolasi Data (Privacy)**: Kebijakan Row Level Security (RLS) memastikan warga hanya dapat melihat nota miliknya sendiri.
3. **Keamanan Autentikasi**: Kata sandi di-hash dengan `scrypt` + salt; token sesi disimpan sebagai hash `SHA-256` dalam cookie `httpOnly`; percobaan masuk dibatasi maksimal 8 kali dalam 15 menit per akun.
4. **Aksesibilitas & Responsif**: Mendukung layar desktop maupun ponsel (`360px`–`1920px`), dengan navigasi bawah khusus mobile (`Navigasi.tsx`).
