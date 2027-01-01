-- Hi-Clean: skema basis data.
-- Semua tabel ditaruh di skema sendiri supaya tidak ikut terbuka lewat API otomatis Supabase.
create schema if not exists hiclean;
set search_path to hiclean;

create type peran as enum ('warga', 'pengepul', 'pengelola');

-- Satu wilayah = satu pengelola RT beserta gang-gangnya.
create table wilayah (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (length(nama) between 3 and 60),
  kota text not null default '',
  -- Ruang contoh memakai jam tiruan supaya alur seminggu bisa dicoba sekali duduk.
  contoh boolean not null default false,
  tetap boolean not null default false,
  waktu_contoh timestamptz,
  waktu_disetel timestamptz,
  tanggal_contoh date,
  dibuat timestamptz not null default now(),
  check (not contoh or (waktu_contoh is not null and waktu_disetel is not null and tanggal_contoh is not null))
);

create table gang (
  id uuid primary key default gen_random_uuid(),
  wilayah_id uuid not null references wilayah on delete cascade,
  nama text not null check (length(nama) between 2 and 40),
  kode text not null unique check (kode ~ '^[A-Z0-9]{6,12}$'),
  jumlah_rumah smallint not null check (jumlah_rumah between 2 and 60),
  urutan smallint not null default 1,
  dibuat timestamptz not null default now(),
  unique (wilayah_id, nama)
);

create table profil (
  id uuid primary key default gen_random_uuid(),
  wilayah_id uuid not null references wilayah on delete cascade,
  gang_id uuid references gang on delete restrict,
  peran peran not null,
  nama text not null check (length(nama) between 2 and 40),
  no_rumah smallint check (no_rumah between 1 and 99),
  aktif boolean not null default true,
  dibuat timestamptz not null default now(),
  check ((peran = 'warga') = (gang_id is not null and no_rumah is not null))
);
-- Satu rumah satu akun warga.
create unique index satu_akun_per_rumah on profil (gang_id, no_rumah) where peran = 'warga' and aktif;
create index profil_wilayah on profil (wilayah_id, peran);

-- Data masuk dipisah dari profil. Tabel ini tidak bisa dibaca peran aplikasi.
create table akun (
  profil_id uuid primary key references profil on delete cascade,
  nama_akun text not null unique check (nama_akun ~ '^[a-z0-9._]{4,30}$'),
  sandi_hash text not null
);

create table sesi (
  token_hash text primary key,
  profil_id uuid not null references profil on delete cascade,
  dibuat timestamptz not null default now(),
  kedaluwarsa timestamptz not null
);
create index sesi_profil on sesi (profil_id);

create table percobaan_masuk (
  nama_akun text not null,
  waktu timestamptz not null default now()
);
create index percobaan_masuk_waktu on percobaan_masuk (nama_akun, waktu);

-- Hari tetap milik satu gang. 1 = Senin sampai 7 = Minggu.
create table jadwal (
  id uuid primary key default gen_random_uuid(),
  gang_id uuid not null unique references gang on delete cascade,
  pengepul_id uuid not null references profil on delete restrict,
  hari smallint not null check (hari between 1 and 7),
  jam time not null,
  mulai date not null
);

-- Kejadian pada satu tanggal. Pengganti dicatat di sini tanpa mengubah jadwal tetap.
create table kunjungan (
  id uuid primary key default gen_random_uuid(),
  gang_id uuid not null references gang on delete cascade,
  tanggal date not null,
  jam time not null,
  pengepul_tetap_id uuid not null references profil on delete restrict,
  pengepul_id uuid not null references profil on delete restrict,
  berhalangan_pada timestamptz,
  tiba_pada timestamptz,
  selesai_pada timestamptz,
  unique (gang_id, tanggal),
  check (selesai_pada is null or tiba_pada is not null)
);
create index kunjungan_pengepul on kunjungan (pengepul_id, tanggal);

create table jenis_barang (
  id uuid primary key default gen_random_uuid(),
  wilayah_id uuid not null references wilayah on delete cascade,
  nama text not null check (length(nama) between 2 and 30),
  ikon text not null default 'lain',
  urutan smallint not null default 1,
  aktif boolean not null default true,
  unique (wilayah_id, nama)
);

-- Harga lama tidak ditimpa. Harga yang berlaku adalah baris terbaru.
create table harga (
  id uuid primary key default gen_random_uuid(),
  jenis_id uuid not null references jenis_barang on delete cascade,
  pengepul_id uuid not null references profil on delete cascade,
  per_kg integer not null check (per_kg between 0 and 1000000),
  berlaku_mulai timestamptz not null
);
create index harga_berlaku on harga (pengepul_id, jenis_id, berlaku_mulai desc);

-- kantong = 0 berarti warga menyatakan minggu ini kosong.
create table tanda_ada (
  id uuid primary key default gen_random_uuid(),
  kunjungan_id uuid not null references kunjungan on delete cascade,
  warga_id uuid not null references profil on delete cascade,
  kantong smallint not null check (kantong between 0 and 20),
  jenis_perkiraan uuid[] not null default '{}',
  dibuat timestamptz not null,
  unique (kunjungan_id, warga_id)
);

create table setoran (
  id uuid primary key default gen_random_uuid(),
  kunjungan_id uuid not null references kunjungan on delete restrict,
  warga_id uuid not null references profil on delete restrict,
  pengepul_id uuid not null references profil on delete restrict,
  nomor text not null,
  total integer not null check (total >= 0),
  dibayar_pada timestamptz not null,
  dibuka_pada timestamptz,
  unique (kunjungan_id, warga_id)
);
create index setoran_warga on setoran (warga_id, dibayar_pada desc);

create table setoran_item (
  id uuid primary key default gen_random_uuid(),
  setoran_id uuid not null references setoran on delete cascade,
  jenis_id uuid not null references jenis_barang on delete restrict,
  berat_kg numeric(6, 2) not null check (berat_kg > 0 and berat_kg <= 500),
  harga_per_kg integer not null check (harga_per_kg >= 0),
  subtotal integer generated always as (round(berat_kg * harga_per_kg)::integer) stored,
  unique (setoran_id, jenis_id)
);

create table laporan (
  id uuid primary key default gen_random_uuid(),
  setoran_id uuid not null unique references setoran on delete cascade,
  hal text not null check (hal in ('berat', 'harga', 'uang', 'lainnya')),
  isi text not null default '' check (length(isi) <= 300),
  dibuat timestamptz not null,
  tanggapan text check (length(tanggapan) <= 300),
  selesai_pada timestamptz
);
