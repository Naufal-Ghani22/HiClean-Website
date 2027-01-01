# Panduan untuk tim

Dokumen ini untuk anggota tim yang ikut mengerjakan Hi-Clean. Penjelasan aplikasinya ada di [README](README.md).

## Mulai

Perlu Node.js 22 atau yang lebih baru.

```bash
git clone https://github.com/Naufal-Ghani22/HiClean-Website.git
cd HiClean-Website
npm install
npm run dev
```

Buka `http://localhost:3000/coba`, pilih Warga, lalu ikuti tombol kuning di bilah atas sampai selesai. Dalam beberapa menit kamu sudah melihat alur ketiga peran.

Basis datanya tersimpan di folder `.data` di komputermu sendiri, jadi perubahan datamu tidak memengaruhi anggota lain. Kalau datanya berantakan, matikan server lalu hapus folder itu. Jalankan satu server saja dalam satu waktu, karena folder `.data` tidak bisa dipakai dua server sekaligus.

## Cara kerja

1. Ambil versi terbaru: `git switch main` lalu `git pull`.
2. Buat cabang untuk satu pekerjaan: `git switch -c perbaiki-halaman-nota`.
3. Commit dengan akun GitHub milikmu sendiri dan tulis apa yang berubah. Lomba menilai riwayat commit, jadi jangan menggabungkan semua pekerjaan dalam satu commit atau mengubah tanggalnya.
4. Periksa sebelum mendorong:

   ```bash
   npm run periksa
   npm run uji
   npm run build && npm run uji:layar
   ```

5. Dorong cabangnya, buka pull request, lalu minta satu anggota lain membacanya.

`uji:layar` membuka Chrome atau Edge tanpa jendela dan mencoba semua alur. Hentikan server lain dulu kalau memori laptopmu terbatas. Untuk menguji satu kelompok saja: `npm run uji:layar -- utama`. Kelompoknya `utama`, `rtBaru`, `laporan`, `lewat`, dan `tampilan`.

## Mencari berkas

| Yang mau diubah | Tempatnya |
|---|---|
| Halaman muka | `app/page.tsx` dan `komponen/muka/` |
| Maket 3D | `komponen/maket/bangunan.ts` untuk bentuk, `komponen/maket/adegan.ts` untuk kamera dan gerak |
| Layar warga, pengepul, pengelola RT | `app/(aplikasi)/warga`, `pengepul`, `rt`, dengan komponennya di `komponen/` |
| Warna, huruf, sudut | `app/globals.css` |
| Bentuk tombol, kartu, isian | `komponen/dasar/gaya.ts` |
| Aturan saat data berubah | `lib/aksi/` |
| Data yang dibaca layar | `lib/data/` |
| Isi ruang contoh | `lib/contoh/benih.ts` |
| Tabel dan hak akses | `db/migrasi/` |

Nama berkas, fungsi, dan kolom memakai bahasa Indonesia. Teruskan kebiasaan itu.

## Yang dijaga

- Aturan layanannya: pengepul tetap datang tiap minggu, berapa pun isinya. Jangan menambah syarat muatan minimal.
- Warna diambil dari nama yang sudah ada di `app/globals.css`, seperti `hutan`, `daun`, dan `kuning`. Di dalam aplikasi, kuning dipakai hemat untuk tombol utama, kantong, dan hal yang perlu tindakan.
- Pemisah teks memakai ` | `. Lencana tanpa titik di depannya. Judul tidak memakai huruf berongga.
- Teks pendek, memakai "kamu", dan tombol menyebut apa yang terjadi, misalnya "Simpan nota dan bayar".
- Tidak memakai gambar buatan AI. Ikon antarmuka dari Phosphor, ikon barang dari `komponen/dasar/IkonBarang.tsx`.
- Semua perubahan data lewat `lib/aksi/`, dan pembacaannya lewat `sebagai(...)` supaya hak akses per baris tetap berlaku. Fungsi `sistem(...)` melewati pembatasan itu, jadi pakai hanya untuk masuk, mendaftar, dan pekerjaan sejenis.
- Perubahan tabel ditulis di berkas baru, misalnya `db/migrasi/004_nama.sql`. Berkas 001 sampai 003 tidak diubah lagi.
- Jangan memasukkan `.env.local`, kata sandi, atau data warga asli ke repo. Repo ini publik.

## Keadaan per 1 Januari 2027

Sudah jadi: halaman muka, masuk dan daftar, semua layar ketiga peran, ruang contoh untuk juri, poster gang, unduhan CSV, dan pengujiannya.

Belum dikerjakan:

- [ ] Mencoba di HP Android dan iPhone sungguhan
- [ ] Menayangkan aplikasi dengan basis data PostgreSQL
- [ ] Menambahkan alamat tayang dan nama anggota tim ke README
- [ ] Mencocokkan isi proposal dengan aplikasi yang sudah jadi

## Kalau memakai AI

Boleh, asalkan disebut di README dan proposal, hasilnya diperiksa, dan kamu bisa menjelaskan kode yang kamu masukkan. Kalau bagian yang dibantu AI bertambah, perbarui bagian "Penggunaan AI" di README.
