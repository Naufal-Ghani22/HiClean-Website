# Laporan Pembaruan PRD & Daftar Fitur — Update 2 Januari 2027

**Branch GitHub:** `Update-2-Januari-2027`  
**Fokus Pembaruan:** Penyempurnaan UI/UX serta kelengkapan fitur untuk role **Warga** dan **Pengepul**.

> Catatan ini menggambarkan keadaan cabang `Update-2-Januari-2027`. Fitur yang waktu itu masih tersimpan di peramban sudah dipindah ke basis data. Lihat [UPDATE_SEMPURNA_2_JANUARI_2027.md](UPDATE_SEMPURNA_2_JANUARI_2027.md).

---

## 1. Catatan Status & Batasan Pengembangan Saat Ini

> [!IMPORTANT]
> Dokumen ini mencatat kondisi riil per **2 Januari 2027** setelah pembaruan role **Warga** dan **Pengepul**:
> 1. **Belum Terintegrasi Penuh ke PostgreSQL & Supabase**: Sejumlah fitur interaktif baru (seperti riwayat suara *Tekan & Bicara*, layanan komunitas warga *Titip Tetangga / Bantu Angkat / Sedekah Gang / Kardus UMKM / Bongkar Gudang*, status *Lewati Rumah*, konfirmasi *Saya Datang*, serta preferensi *Ukuran Huruf & Tema* di halaman Akun) saat ini masih berjalan pada *client state* / `localStorage` dan **belum dihubungkan ke skema tabel PostgreSQL / Supabase**.
> 2. **Role Pengelola Wilayah / Mitra (`/rt`) Belum Diatur Ulang**: Fokus pembaruan kali ini hanya pada **Warga** dan **Pengepul**; penyesuaian UI dan alur kerja role **Pengelola Wilayah / Mitra** akan dikerjakan pada tahap berikutnya.
> 3. **Skema Biaya Bisnis & Ekonomi Sirkular Belum Final**: Angka estimasi jual ke *offtaker*, margin bersih mitra, *fee* ekosistem 5%, serta skema insentif sirkular (seperti konversi *EcoPoints*, iuran kas gang, dan harga keekonomian material) masih bersifat kalkulasi estimasi dan perlu difinalisasi agar model ekonomi sirkularnya solid dan siap produksi.

---

## 2. Daftar & Penjabaran Fitur Role Warga (`/warga`)

### A. Halaman Utama Jadwal & Beranda (`/warga`)
1. **Banner Informasi & Ringkasan Modal (`BannerWargaCarousel.tsx`)**
   - Pencarian cepat menu layanan & daftar harga material langsung dari bilah atas.
   - Carousel 3 slide (*Jadwal Terdekat*, *Dampak Lingkungan*, *Program Komunitas*) dengan pola *dot-matrix* halus dan tombol **Lihat Ringkasan** yang membuka modal teks ringkasan ala Spotify.
2. **Menu Cepat 4 Kartu Berwarna (`OrnamenWarga.tsx`)**
   - Akses langsung ke **Layanan** (hijau), **Arsip Nota** (biru), **Kehadiran** (kuning hangat), dan **Akun Saya** (abu-abu gelap).
3. **Jadwal Jemput & Pelacak Antrean (`PelacakJemputan.tsx`)**
   - Menampilkan tanggal jemput berikutnya, batas waktu menandai barang (H-1 pukul 20.00), status petugas (*Menunggu*, *Tiba*, *Berhalangan*, *Diganti*, *Selesai*), serta estimasi sisa antrean (*"Giliran Saya Kapan?"*).
4. **Peta Lokasi & Rute Gang (`PetaWilayahSidoarjo.tsx`)**
   - Peta visual wilayah Tulangan, Sidoarjo bergaya Gojek dengan penanda rumah warga dan tautan langsung ke Google Maps.
5. **Tombol "Ada Barang" (`TandaiBarang.tsx`)**
   - Warga memilih jumlah kantong dan perkiraan jenis barang sebelum batas waktu, serta dapat mengubah atau membatalkan sebelum ditutup.
6. **Tekan & Bicara / Voice Note (`TekanBicara.tsx`)**
   - Menggunakan `SpeechRecognition` (`id-ID`) dengan tombol maskot burung hantu **ECOVA** (serta tombol melayang di layar) agar warga cukup menekan dan mengucapkan jumlah kantong lalu dikonfirmasi sebelum disimpan.
7. **Katalog Material & Harga per Kg (`KatalogMaterial.tsx`)**
   - Menampilkan daftar harga kardus, botol plastik, besi, kertas, dan aluminium lengkap dengan foto produk, filter kategori, dan bilah ringkasan pilihan.

### B. Halaman Layanan Komunitas Warga (`/warga/layanan`)
8. **Titip Tetangga**: Warga yang berhalangan di rumah dapat menitipkan kantong barang ke rumah tetangga yang bersedia; nota tetap dicatat atas nama pemilik barang.
9. **Bantu Angkat**: Opsi khusus bagi lansia atau penyandang disabilitas agar petugas mengetahui harus mengetuk pintu dan membantu mengangkat barang.
10. **Sedekah Barang (Kas Gang)**: Pilihan untuk menyalurkan hasil penimbangan ke kas tujuan gang (misalnya lampu jalan atau kebersihan RT) beserta progres dana terkumpul.
11. **Kardus Cari Pemilik (UMKM)**: Daftar permintaan kardus utuh dari UMKM sekitar sehingga warga bisa menjual kardus layak pakai dengan harga di atas kiloan biasa.
12. **Hari Bongkar Gudang**: Jadwal khusus pembersihan barang besar menumpuk yang dibuka oleh pengelola RT.

### C. Nota, Riwayat & Pengaturan Akun (`/warga/nota`, `/warga/riwayat`, `/warga/akun`)
- **Nota & Konfirmasi Setuju (`/warga/nota`, `/warga/nota/[id]`)**:
  - Ringkasan **Total Hasil Penjualan**, **Total Material**, dan **Emisi Dicegah** dengan ikon 3D kustom serta grafik tren berat mingguan.
  - Rincian item timbangan per nota beserta tombol **Setuju** (mengunci nota) atau lapor selisih.
- **Riwayat Kehadiran Petugas (`/warga/riwayat`)**:
  - Cincin persentase ketepatan kedatangan petugas dan log mingguan (*Datang*, *Diganti*, *Tidak Datang*).
- **Profil & Pengaturan Akun (`/warga/akun`)**:
  - Pembaruan biodata/kontak, pengaturan **Ukuran Huruf** (*Kecil*, *Sedang*, *Besar*), **Tema Tampilan** (*Terang*, *Gelap*), **Urutan Beranda**, **Pengingat H-1**, serta **Keamanan & Keluar** di bagian bawah.

---

## 3. Daftar & Penjabaran Fitur Role Pengepul (`/pengepul`)

### A. Operasional Lapangan (`/pengepul`)
1. **Intip Muatan Sebelum Berangkat**:
   - Menampilkan total rumah siap jemput, jumlah kantong, estimasi berat (`±kg`), dan estimasi potensi transaksi sebelum pengepul berangkat ke gang.
2. **Konfirmasi Kehadiran dengan Alasan (`TombolBerhalangan.tsx`)**:
   - Tombol **Saya Datang** untuk mengonfirmasi kesiapan berangkat, serta tombol **Berhalangan** dengan pilihan alasan cepat (*Kendaraan bermasalah*, *Sakit / keperluan mendadak*, *Cuaca buruk*) atau alasan kustom.
3. **Daftar Prioritas Rute & Arahkan Google Maps**:
   - Daftar gang diurutkan berdasarkan kesiapan muatan, dilengkapi tombol **Arahkan** (membuka Google Maps ke gang tujuan) dan **Buka Daftar Rumah**.
4. **Ringkasan Lapangan & Tutup Hari**:
   - Kartu progres penyelesaian rumah (*X dari Y rumah selesai*), ringkasan kas dibayarkan, dan pintasan menuju **Tutup Hari & Rekap**.

### B. Halaman Peta & Navigasi Rute (`/pengepul/rute`)
5. **Peta Navigasi Wilayah & Urutan Kunjungan Gang**:
   - Halaman khusus untuk memantau posisi pin urutan gang (`1`, `2`, `3`) pada peta wilayah Sidoarjo, tombol **Navigasi Google Maps**, tombol **Mulai Operasional Gang**, dan daftar kartu urutan kunjungan gang satu baris yang rapi.

### C. Halaman Daftar Rumah & Timbangan (`/pengepul/gang/[id]` & `/timbang/[warga]`)
6. **Tampilan Rute Lapangan ala Gojek Driver (`FiturLapanganGang.tsx`)**:
   - Peta rute di bagian atas dengan pin titik rumah aktif dan tombol navigasi Maps.
   - Kartu *order sheet* di bawah berisi rumah tujuan berikutnya (**1**, **2**, dst. dengan kotak nomor urut putih bersih), tombol **Buka Map**, dan tombol CTA **Sampai & Mulai Timbang** yang otomatis mencatat kedatangan lalu membuka layar timbangan.
7. **Suara Rumah Berikutnya**:
   - Tombol bulat speaker (`speechSynthesis` `id-ID`) untuk membacakan nomor rumah, nama warga, jumlah kantong, dan penanda perlu bantu angkat.
8. **Penanda Bantu Angkat**:
   - Pita informasi khusus berwarna kuning pada rumah warga yang membutuhkan bantuan angkat barang dan ketuk pintu.
9. **Lewati Rumah dengan Alasan**:
   - Tombol **Lewati Rumah** membuka modal pilihan alasan (*Pagar tutup*, *Barang tidak ada*, *Rumah kosong*, atau catatan lain) sehingga antrean langsung maju ke rumah berikutnya.
10. **Nimbang Sambil Ngomong & Persetujuan Nota (`Timbangan.tsx`)**:
    - Mendukung input suara (`SpeechRecognition` `id-ID`, mis. *"Kardus 3,5"*) yang otomatis mengisi berat material, menghitung total, dan membacakan total rupiahnya lewat `speechSynthesis` (tetap mendukung ketik manual).
    - Konfirmasi **Warga menyetujui nota** sebelum menyimpan transaksi, lalu menampilkan tombol **Lanjut ke Rumah Berikutnya** beserta hitung mundur otomatis.

### D. Rekap Tutup Hari & Daftar Harga (`/pengepul/rekap` & `/pengepul/harga`)
- **Rekap & Tutup Hari (`/pengepul/rekap`)**:
  - Pilihan tanggal harian, kartu ringkasan total kilogram & uang dibayarkan, estimasi jual ke *offtaker*, margin bersih mitra, dan *fee* ekosistem 5%.
  - Grafik donat melingkar (`DonutAnalitik`) untuk seluruh material, daftar **Isi Muatan per Material** dengan foto material berbentuk lingkaran, serta **Daftar Nota Tersimpan** (`DaftarNotaRekap.tsx`) dengan paginasi **5 nota per slide** (`<` / `>`) dan modal **Lihat Semua Penjual** per tanggal.
- **Daftar Harga Beli Resmi (`/pengepul/harga`)**:
  - Grid kartu material dengan foto lingkaran ala *super-app*, tarif `/ kg`, serta modal ubah harga dengan tombol penyesuaian cepat (`-Rp 500`, `-Rp 200`, `+Rp 200`, `+Rp 500`).
