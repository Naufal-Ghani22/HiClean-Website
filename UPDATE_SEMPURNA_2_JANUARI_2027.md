# Catatan pembaruan cabang `sempurnakan-2-januari`

Lanjutan dari `Update-2-Januari-2027`. Sasarannya tiga: semua tombol bekerja dan tersimpan, layar tidak terlalu ramai, dan rute bisa dilihat di peta.

## Fitur yang sekarang tersimpan di basis data

| Fitur | Sebelumnya | Sekarang |
|---|---|---|
| Bantu angkat, titip tetangga | `localStorage` | Kolom di `tanda_ada`, terbaca petugas di daftar rumah |
| Lewati rumah | `localStorage` | Tabel `lewat`, warga melihat alasannya |
| Saya datang dan alasan berhalangan | `localStorage` | Kolom di `kunjungan`, pengelola langsung melihat siapa yang perlu diganti |
| Setuju nota | `localStorage` | `setoran.disetujui_pada`, tidak bisa ditekan selagi ada laporan terbuka |
| Sedekah ke kas gang | Angka contoh | Tabel `kas_gang`, pengelola menerima uangnya dan mencatat pemakaiannya |
| Pengumuman | Belum ada | Tabel `pengumuman`, untuk semua warga atau satu gang |
| Form kerja sama | Tidak tersimpan | Tabel `permintaan_kerja_sama` |

## Peta rute

`komponen/arena/ArenaRute.tsx` menggambar gang, rumah, dan pikap dari catatan hari itu. Bisa digeser, diperbesar, diputar ulang, dan dibuka penuh. Tombol "Buka navigasi" membawa petugas ke Google Maps kalau titik gangnya sudah dipasang pengelola.

## Dasbor pengelola RT

- Satu hal yang perlu ditindak tampil paling atas, misalnya petugas berhalangan atau laporan nota.
- Peta rute yang sedang berjalan.
- Jadwal minggu ini dan tombol ganti petugas.
- Kas gang, pengumuman, poster, dan stiker QR untuk rumah tanpa HP.

## Yang dilepas

- Gambar buatan AI di `public/gambar`. Lomba meminta pemakaian AI disebutkan, dan gambar kantor atau orang yang tidak ada bisa dipersoalkan juri.
- Nama PT, alamat kantor, dan surel yang belum benar-benar ada.
- EcoPoints, kardus UMKM, dan bongkar gudang, karena belum punya proses di baliknya.
- Angka emisi dan penghematan TPA, karena belum ada rumus bersumber.
- Halaman `/cara-kerja` dan `/keunggulan`. Isinya sudah ada di halaman muka, dan alamat lamanya dialihkan ke sana.

Semuanya masih bisa dilihat di riwayat cabang `Update-2-Januari-2027`.

## Tampilan

- Halaman muka: maket 3D yang berjalan saat digulir, tiga layar asli aplikasi, peta rute yang bisa dicoba, dan hitungan nota.
- Aksen hijau bergradasi dipakai di jalur rute, kartu utama, tombol utama, batang kemajuan, dan menu aktif.
- Pengaturan "kurangi gerakan" di HP atau laptop dihormati.
- Logo ECOVA digambar ulang sebagai SVG dengan bentuk yang sama.

## Masih terbuka

- Harga paket dan isi PRD bagian bisnis tidak diubah selain tanda "Menyusul".
- Belum dicoba di HP Android dan iPhone sungguhan.
- Belum tayang dengan PostgreSQL sungguhan.
