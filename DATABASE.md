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
