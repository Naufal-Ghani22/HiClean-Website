-- Permintaan kerja sama dari halaman publik. Hanya bisa ditulis lewat server, tidak terbaca oleh akun mana pun di aplikasi.
set search_path to hiclean;

create table permintaan_kerja_sama (
  id uuid primary key default gen_random_uuid(),
  segmen text not null check (segmen in ('kawasan', 'pemda', 'offtaker')),
  nama text not null check (length(nama) between 2 and 60),
  instansi text not null check (length(instansi) between 2 and 80),
  kontak text not null check (length(kontak) between 6 and 80),
  kebutuhan text not null default '' check (length(kebutuhan) <= 400),
  dibuat timestamptz not null default now()
);
alter table permintaan_kerja_sama enable row level security;
revoke all on permintaan_kerja_sama from hiclean_app;
