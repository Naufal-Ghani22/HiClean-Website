# Hi-Clean

![Halaman muka Hi-Clean: maket Gang Melati dan tulisan Pengepul datang tiap minggu, berapa pun isinya](dokumen/muka.png)

Hi-Clean memasang satu hari jemput barang bekas yang tetap untuk setiap gang. Warga menandai kardus, botol, atau besinya, lalu menaruhnya di depan rumah. Pengepul datang pada hari itu, menimbang, membayar tunai, dan notanya masuk ke akun warga.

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
| Warga | Melihat hari jemput dan siapa yang datang, menandai barang atau menulis kosong, membuka nota, melaporkan nota yang tidak cocok, melihat riwayat kedatangan |
| Pengepul | Melihat rute dan rumah yang menandai, mencatat tiba, menimbang beberapa jenis barang sekaligus, mencatat rumah tanpa akun, memberi tahu saat berhalangan, mengatur harga, membuka rekap muatan |
| Pengelola RT | Membuat gang dan jadwal tetap, menunjuk pengganti, membagikan pengingat WA dan poster berkode QR, menjawab laporan, mengatur akun, mengunduh riwayat dalam CSV |

![Papan jadwal pengelola RT](dokumen/rt.webp)

## Teknologi

- Next.js 16 (App Router dan Server Actions), React 19, TypeScript
- PostgreSQL dengan Row Level Security. Di laptop memakai PGlite, jadi tidak perlu memasang basis data
- Tailwind CSS 4
- Three.js untuk maket gang di halaman muka. Modelnya disusun dari bentuk dasar di `komponen/maket`, tanpa berkas 3D dari luar
- Zod untuk memeriksa isian, Vitest dan Playwright untuk pengujian, axe-core untuk aksesibilitas

## Menjalankan di komputer sendiri

Perlu Node.js 22 atau yang lebih baru.

```bash
git clone https://github.com/Naufal-Ghani22/HiClean-Website.git
cd HiClean-Website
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
npm run uji                           # hitungan, hak akses, dan jalur PostgreSQL
npm run build && npm run uji:layar    # semua alur lewat Chrome atau Edge
```

`uji:layar` menjalankan aplikasi hasil build dengan basis data kosong, lalu memakainya sebagai tiga peran. Setiap layar juga diperiksa pada lebar 360, 768, 1280, dan 1920 piksel serta terhadap aturan WCAG 2.2 tingkat AA yang bisa diuji otomatis oleh axe.

## Susunan folder

```
app/            halaman dan rute
komponen/       tampilan: dasar, muka, maket 3D, lalu satu folder untuk setiap peran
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
```

Tabel `percobaan_masuk` berdiri sendiri dan dipakai untuk membatasi percobaan masuk.

## Keamanan

- Setiap permintaan pengguna berjalan dengan peran basis data terbatas. Kebijakan Row Level Security menyaring barisnya, jadi warga tidak bisa membaca nota tetangga walaupun alamatnya ditebak.
- Jam tiba dicatat oleh server dan tidak bisa dimundurkan. Total nota yang tidak sama dengan rinciannya ditolak basis data, dan nota terkunci setelah gang ditutup.
- Kata sandi disimpan sebagai hash scrypt dengan garam. Token sesi disimpan sebagai hash SHA-256 dan dikirim lewat kuki `httpOnly`.
- Percobaan masuk yang gagal dibatasi delapan kali dalam 15 menit untuk setiap akun.

## Ikut mengerjakan

Alur kerja tim, letak berkas, dan daftar yang belum selesai ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## Penggunaan AI

Konsep Hi-Clean dan aturan jemputnya berasal dari tim. Kode, teks antarmuka, dan rancangan visualnya dikerjakan dengan bantuan Claude lewat Claude Code. Tidak ada gambar buatan AI di aplikasi ini.

## Sumber dan lisensi bahan

- Data pengurangan sampah Surabaya tahun 2024: [Keputusan Wali Kota Surabaya Nomor 100.3.3.3/210/436.1.2/2025](https://jdih.surabaya.go.id/uploads/peraturan/2025kepwali3578100-3-3-3-210-436-1-2-2025.pdf)
- Huruf: Overpass dan Plus Jakarta Sans, SIL Open Font License 1.1
- Ikon antarmuka: Phosphor Icons, lisensi MIT
- Logo, ikon barang, denah, dan maket 3D dibuat khusus untuk Hi-Clean
