# Dokumentasi Basis Data — ECOVA

Aplikasi menggunakan **PostgreSQL** (dan **PGlite** otomatis di folder `.data` saat dijalankan secara lokal tanpa server PostgreSQL eksternal). Seluruh tabel diisolasi dalam skema khusus bernama **`hiclean`** agar tidak terekspos secara langsung oleh API publik default.

File migrasi berada di folder `db/migrasi/`:
1. `001_skema.sql` — Definisi enum, tabel, relasi, dan constraint.
2. `002_penjaga.sql` — Fungsi dan trigger penjaga integritas bisnis di level database.
3. `003_hak_akses.sql` — Kebijakan Row Level Security (RLS) per peran pengguna.

---

## 1. Diagram Relasi Entitas (ERD)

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

---

## 2. Daftar Tabel (`schema hiclean`)

Enum peran: `peran = ('warga', 'pengepul', 'pengelola')`.

| Tabel | Fungsi Utama | Kolom Kunci & Aturan Penting |
|---|---|---|
| `wilayah` | Satu entitas lingkungan/RT/kawasan yang dikelola seorang `pengelola`. | `id`, `nama`, `kota`, `contoh` (flag ruang simulasi beserta `waktu_contoh`, `waktu_disetel`, `tanggal_contoh`). |
| `gang` | Sub-wilayah/klaster/gang di dalam `wilayah`. | `id`, `wilayah_id`, `nama`, `kode` (6–12 karakter alfanumerik kapital untuk daftar warga), `jumlah_rumah` (2–60), `urutan`. |
| `profil` | Data pengguna untuk semua peran (`warga`, `pengepul`, `pengelola`). | `id`, `wilayah_id`, `gang_id`, `peran`, `nama`, `no_rumah` (wajib untuk `warga`), `aktif`. Constraint unik: 1 akun warga aktif per rumah (`satu_akun_per_rumah`). |
| `akun` | Kredensial login (dipisah dari `profil` agar tidak terbaca oleh peran aplikasi). | `profil_id` (PK/FK ke `profil`), `nama_akun` (unik), `sandi_hash`. |
| `sesi` | Token sesi aktif pengguna. | `token_hash` (PK), `profil_id`, `dibuat`, `kedaluwarsa`. |
| `percobaan_masuk` | Pencatat percobaan login gagal untuk rate-limiting. | `nama_akun`, `waktu` (berdiri sendiri). |
| `jadwal` | Jadwal mingguan tetap milik satu `gang`. | `id`, `gang_id` (unik), `pengepul_id`, `hari` (`1` = Senin s.d. `7` = Minggu), `jam`, `mulai`. |
| `kunjungan` | Kejadian penjemputan pada tanggal spesifik. Pengganti dicatat di sini tanpa mengubah `jadwal` tetap. | `id`, `gang_id`, `tanggal`, `jam`, `pengepul_tetap_id`, `pengepul_id`, `berhalangan_pada`, `tiba_pada`, `selesai_pada`. |
| `jenis_barang` | Master kategori material daur ulang per `wilayah`. | `id`, `wilayah_id`, `nama`, `ikon`, `urutan`, `aktif`. |
| `harga` | Riwayat harga per kg dari tiap pengumpul. Harga lama tidak ditimpa; baris terbaru yang berlaku. | `id`, `jenis_id`, `pengepul_id`, `per_kg`, `berlaku_mulai`. |
| `tanda_ada` | Penandaan dari warga menjelang penjemputan (`kantong = 0` berarti rumah menyatakan kosong). | `id`, `kunjungan_id`, `warga_id`, `kantong` (0–20), `jenis_perkiraan` (`uuid[]`), `dibuat`. |
| `setoran` | Header nota transaksi tunai hasil penimbangan warga pada satu `kunjungan`. | `id`, `kunjungan_id`, `warga_id`, `pengepul_id`, `nomor`, `total`, `dibayar_pada`, `dibuka_pada`. |
| `setoran_item` | Rincian berat dan harga per material dalam satu `setoran`. | `id`, `setoran_id`, `jenis_id`, `berat_kg`, `harga_per_kg`, `subtotal` (*generated column*: `round(berat_kg * harga_per_kg)`). |
| `laporan` | Pengaduan selisih nota oleh warga dan tanggapan pengelola. | `id`, `setoran_id` (unik), `hal` (`berat`, `harga`, `uang`, `lainnya`), `isi`, `tanggapan`, `selesai_pada`. |

---

## 3. Penjaga Integritas Database (`002_penjaga.sql`)

Aturan bisnis kritis dijaga langsung oleh trigger PostgreSQL sehingga tetap aman meskipun kode aplikasi mengalami bug:

- **`jaga_kedatangan`** (before update on `kunjungan`):
  - `HC010`: Hanya `pengepul` yang boleh mencatat kedatangan (`tiba_pada`).
  - `HC001`: `tiba_pada` yang sudah tercatat tidak dapat diubah/dimundurkan.
  - `HC002`: Kedatangan hanya bisa dicatat pada tanggal kunjungan yang sesuai (zona `Asia/Jakarta`).
  - `HC003`: Pengepul tidak dapat diganti setelah `tiba_pada` tercatat.
  - `HC004`: Identitas kunjungan (`gang_id`, `tanggal`, `pengepul_tetap_id`) tidak boleh diubah.
- **`jaga_setoran`** (before insert/update on `setoran`):
  - `HC005`: Nota hanya bisa dibuat jika pengepul sudah menekan tiba.
  - `HC006`: Hanya pengepul yang bertugas pada kunjungan tersebut yang dapat membuat setoran.
  - `HC007`: Warga penerima setoran harus berada di gang yang dikunjungi.
- **`jaga_total`** (deferred constraint trigger on `setoran` & `setoran_item`):
  - `HC008`: Total rupiah pada `setoran` harus selalu sama persis dengan `SUM(subtotal)` pada `setoran_item`.
- **`jaga_pengepul`** (before insert/update on `jadwal` & `kunjungan`):
  - `HC009`: Pengepul yang ditunjuk harus berstatus `peran = 'pengepul'` dan berada di `wilayah_id` yang sama.

---

## 4. Menjalankan & Memasang Migrasi

- **Mode Lokal (PGlite otomatis)**:
  Jalankan `npm run dev` — migrasi terpasang otomatis ke folder `.data` saat aplikasi diakses.
- **Mode PostgreSQL Eksternal**:
  Isi `DATABASE_URL` pada `.env.local`, lalu jalankan:
  ```bash
  npm run db:pasang
  ```
