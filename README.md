# ECOVA

![Halaman muka ECOVA: maket Gang Melati dan tulisan Pengepul datang tiap minggu, berapa pun isinya](dokumen/muka.webp)

ECOVA memasang satu hari jemput barang bekas yang tetap untuk setiap gang. Warga menandai kardus, botol, atau besinya, lalu menaruhnya di depan rumah. Pengepul datang pada hari itu, menimbang, membayar tunai, dan notanya masuk ke akun warga.

Aturannya satu: pengepul tetap datang tiap minggu, berapa pun isinya. Minggu yang terlewat ikut tercatat dan terbaca oleh semua orang di gang itu.

Karya untuk IT Competition 9.0, cabang Web Development kategori Mahasiswa.

## Mencoba tanpa mendaftar

Buka `/coba`, lalu pilih peran. Setiap pengunjung mendapat satu RT contoh miliknya sendiri, lengkap dengan riwayat delapan minggu. Bilah di atas layar memandu alurnya dan bisa memajukan waktu dari Selasa sore ke Rabu pagi.

Akun juri untuk halaman `/masuk`:

| Peran | Nama akun | Kata sandi |
|---|---|---|
| Warga | `juri.warga` | `hiclean2027` |
| Pengepul | `juri.pengepul` | `hiclean2027` |
| Pengelola RT | `juri.pengelola` | `hiclean2027` |

Nama orang, harga, dan berat di ruang contoh adalah karangan.

## Yang bisa dilakukan

| Peran | Fitur |
|---|---|
| Warga | Melihat hari jemput, siapa yang datang, dan berapa rumah lagi di depannya. Menandai barang dengan ketukan atau suara, minta bantu angkat, atau titip ke rumah tetangga. Menyetujui nota atau melaporkan yang tidak cocok, dan menyedekahkan sebagian hasilnya ke kas gang |
| Pengepul | Melihat rute hari ini di peta, memastikan datang atau berhalangan, membuka navigasi, mencatat tiba, menimbang dengan ketikan atau suara, mencatat rumah tanpa akun, melewati rumah beserta alasannya, mengatur harga, dan membuka rekap harian |
| Pengelola RT | Membuat gang dan jadwal tetap, memantau rute yang sedang berjalan, menunjuk pengganti, menjawab laporan, mencatat kas gang, menulis pengumuman, mencetak poster dan stiker QR, mengatur akun, dan mengunduh riwayat |

Peta rutenya dihitung dan digambar sendiri dari urutan gang, nomor rumah, dan catatan hari itu. Rumah yang menandai berwarna kuning, yang selesai ditimbang berwarna hijau, dan pikap berada di gang terakhir yang dicatat petugas. Ini denah urutan kerja, jadi petugas tidak dilacak lewat GPS.

![Dasbor pengelola RT](dokumen/rt.webp)

## Teknologi

- Next.js 16 (App Router dan Server Actions), React 19, TypeScript
- PostgreSQL dengan Row Level Security. Di laptop memakai PGlite, jadi tidak perlu memasang basis data
- Tailwind CSS 4
- Three.js untuk maket gang di halaman muka. Modelnya disusun dari bentuk dasar di `komponen/maket`, tanpa berkas 3D dari luar
- Canvas 2D untuk peta rute. Letak rumah, jalan, dan gerak pikapnya dihitung di `lib/arena.ts`
- Web Speech API untuk isian suara dan pembacaan nota. Tombolnya tidak tampil di peramban yang tidak mendukung
- Zod untuk memeriksa isian, Vitest dan Playwright untuk pengujian, axe-core untuk aksesibilitas

## Menjalankan di komputer sendiri

Perlu Node.js 22 atau yang lebih baru.

```bash
git clone https://github.com/Naufal-Ghani22/ecova.git
cd ecova
npm install
npm run dev
```

Buka `http://localhost:3000`. Basis datanya dibuat otomatis di folder `.data` saat halaman pertama yang membutuhkannya dibuka.

Untuk memakai PostgreSQL sungguhan, salin `.env.example` menjadi `.env.local`, isi `DATABASE_URL`, lalu pasang skemanya:

```bash
DATABASE_URL="postgres://..." npm run db:pasang
npm run build
npm start
```

## Pengujian

```bash
npm run periksa                       # tipe TypeScript
npm run uji                           # hitungan, peta, suara, hak akses, dan jalur PostgreSQL
npm run build && npm run uji:layar    # semua alur lewat Chrome atau Edge
```

`uji:layar` menjalankan aplikasi hasil build dengan basis data kosong, lalu memakainya sebagai tiga peran. Setiap layar juga diperiksa pada lebar 360, 768, 1280, dan 1920 piksel serta terhadap aturan WCAG 2.2 tingkat AA yang bisa diuji otomatis oleh axe.

## Susunan folder

```
app/            halaman dan rute
komponen/       tampilan: dasar, muka, maket 3D, arena (peta rute), lalu satu folder untuk setiap peran
lib/aksi/       Server Actions, semua perubahan data lewat sini
lib/data/       pembacaan data untuk setiap peran
lib/db/         sambungan basis data dan pemasangan migrasi
lib/contoh/     pembuat ruang contoh
db/migrasi/     skema, penjaga, dan hak akses dalam SQL
uji/            pengujian
```

## Basis data

```mermaid
erDiagram
  wilayah ||--o{ gang : punya
  wilayah ||--o{ profil : berisi
  wilayah ||--o{ jenis_barang : menerima
  gang ||--o{ profil : dihuni
  profil ||--o| akun : masuk_dengan
  profil ||--o{ sesi : membuka
  gang ||--o| jadwal : punya
  profil ||--o{ jadwal : bertugas
  gang ||--o{ kunjungan : didatangi
  profil ||--o{ kunjungan : menjalankan
  jenis_barang ||--o{ harga : dihargai
  profil ||--o{ harga : memasang
  kunjungan ||--o{ tanda_ada : ditandai
  kunjungan ||--o{ setoran : menghasilkan
  profil ||--o{ setoran : menerima
  setoran ||--|{ setoran_item : berisi
  jenis_barang ||--o{ setoran_item : ditimbang
  setoran ||--o| laporan : dipersoalkan
  kunjungan ||--o{ lewat : melewati
  profil ||--o{ lewat : dilewati
  gang ||--o{ kas_gang : menyimpan
  setoran ||--o| kas_gang : disedekahkan
  wilayah ||--o{ pengumuman : mengabarkan
```

Tabel `percobaan_masuk` dan `permintaan_kerja_sama` berdiri sendiri. Keduanya hanya bisa ditulis server. Penjelasan setiap tabel ada di [DATABASE.md](DATABASE.md).

## Keamanan

- Setiap permintaan pengguna berjalan dengan peran basis data terbatas. Kebijakan Row Level Security menyaring barisnya, jadi warga tidak bisa membaca nota tetangga walaupun alamatnya ditebak.
- Jam tiba dicatat oleh server dan tidak bisa dimundurkan. Total nota yang tidak sama dengan rinciannya ditolak basis data, dan nota terkunci setelah gang ditutup.
- Kata sandi disimpan sebagai hash scrypt dengan garam. Token sesi disimpan sebagai hash SHA-256 dan dikirim lewat kuki `httpOnly`.
- Saat petugas menekan tiba, yang disimpan hanya jaraknya ke titik gang. Koordinat HP-nya tidak dicatat.
- Kas gang tidak bisa minus, dan warga tidak bisa melihat sedekah tetangganya.
- Percobaan masuk yang gagal dibatasi delapan kali dalam 15 menit untuk setiap akun.

## Ikut mengerjakan

Alur kerja tim, letak berkas, dan daftar yang belum selesai ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## Foto dan tekstur

Foto di `public/foto` dan tekstur maket di `public/tekstur` berasal dari fotografer dan pembuat tekstur berlisensi terbuka. Nama pembuat, lisensi, dan tautan sumbernya ada di halaman `/kredit` dan `public/foto/KREDIT.md`. Gambar HP dan laptop di `public/mockup` dirender sendiri dengan Blender dari layar aplikasinya.

## Penggunaan AI

Konsep dan aturan jemputnya berasal dari tim. Kode, teks antarmuka, dan rancangan visualnya dikerjakan dengan bantuan asisten AI, termasuk Claude lewat Claude Code, lalu diperiksa oleh anggota tim. Tidak ada foto atau ilustrasi buatan AI di aplikasi ini.

Aplikasi berjalan tanpa layanan AI. Ada satu fitur pilihan, yaitu menebak jenis barang dari foto lewat Gemini. Tombolnya baru muncul kalau `GEMINI_API_KEY` diisi.

## Sumber dan lisensi bahan

- Data pengurangan sampah Surabaya tahun 2024: [Keputusan Wali Kota Surabaya Nomor 100.3.3.3/210/436.1.2/2025](https://jdih.surabaya.go.id/uploads/peraturan/2025kepwali3578100-3-3-3-210-436-1-2-2025.pdf)
- Huruf: Overpass dan Plus Jakarta Sans, SIL Open Font License 1.1
- Ikon antarmuka: Phosphor Icons, lisensi MIT
- Logo, ikon barang, denah, dan maket 3D dibuat khusus untuk ECOVA
