-- Hak akses per baris. Aplikasi menjalankan permintaan pengguna sebagai peran hiclean_app
-- dan mengisi app.pengguna dengan id profil yang sedang masuk.
set search_path to hiclean;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'hiclean_app') then
    create role hiclean_app nologin;
  end if;
end $$;
grant hiclean_app to current_user;
grant usage on schema hiclean to hiclean_app;

create function wilayah_saya() returns uuid language sql stable security definer set search_path = hiclean as
  $$ select wilayah_id from profil where id = saya() and aktif $$;
create function gang_saya() returns uuid language sql stable security definer set search_path = hiclean as
  $$ select gang_id from profil where id = saya() and aktif $$;
-- Warga hanya boleh tahu berapa rumah yang menandai, tanpa tahu rumah siapa.
create function jumlah_tanda(k uuid) returns integer language sql stable security definer set search_path = hiclean as
  $$ select count(*)::integer from tanda_ada t join kunjungan v on v.id = t.kunjungan_id join gang g on g.id = v.gang_id
     where t.kunjungan_id = k and t.kantong > 0 and g.wilayah_id = wilayah_saya() $$;

-- Satu-satunya hal yang boleh diubah warga pada nota: tanda bahwa nota sudah dibuka.
create function tandai_nota_dibuka(s uuid, pada timestamptz) returns void language sql security definer set search_path = hiclean as
  $$ update setoran set dibuka_pada = pada where id = s and warga_id = saya() and dibuka_pada is null $$;

alter table wilayah enable row level security;
alter table gang enable row level security;
alter table profil enable row level security;
alter table akun enable row level security;
alter table sesi enable row level security;
alter table percobaan_masuk enable row level security;
alter table jadwal enable row level security;
alter table kunjungan enable row level security;
alter table jenis_barang enable row level security;
alter table harga enable row level security;
alter table tanda_ada enable row level security;
alter table setoran enable row level security;
alter table setoran_item enable row level security;
alter table laporan enable row level security;

-- akun, sesi, dan percobaan_masuk sengaja tidak diberi izin apa pun.
grant select on wilayah, gang, profil, jadwal, kunjungan, jenis_barang, harga, tanda_ada, setoran, setoran_item, laporan to hiclean_app;
grant update (nama, kota) on wilayah to hiclean_app;
grant insert, update on gang, jadwal, jenis_barang to hiclean_app;
grant update (nama, no_rumah, aktif) on profil to hiclean_app;
grant update (pengepul_id, berhalangan_pada, tiba_pada, selesai_pada) on kunjungan to hiclean_app;
grant insert on harga to hiclean_app;
grant insert, update, delete on tanda_ada to hiclean_app;
grant insert on setoran to hiclean_app;
grant update (total, dibayar_pada) on setoran to hiclean_app;
grant insert, delete on setoran_item to hiclean_app;
grant insert on laporan to hiclean_app;
grant update (tanggapan, selesai_pada) on laporan to hiclean_app;

create policy wilayah_baca on wilayah for select to hiclean_app using (id = wilayah_saya());
create policy wilayah_ubah on wilayah for update to hiclean_app using (id = wilayah_saya() and peran_saya() = 'pengelola');

create policy gang_baca on gang for select to hiclean_app using (wilayah_id = wilayah_saya());
create policy gang_tambah on gang for insert to hiclean_app with check (wilayah_id = wilayah_saya() and peran_saya() = 'pengelola');
create policy gang_ubah on gang for update to hiclean_app using (wilayah_id = wilayah_saya() and peran_saya() = 'pengelola');

-- Warga melihat dirinya dan nama petugas. Nama tetangga tidak ikut terbuka.
create policy profil_baca on profil for select to hiclean_app using (
  id = saya() or (wilayah_id = wilayah_saya() and (peran <> 'warga' or peran_saya() <> 'warga'))
);
create policy profil_ubah_sendiri on profil for update to hiclean_app using (id = saya()) with check (id = saya());
create policy profil_ubah_pengelola on profil for update to hiclean_app using (wilayah_id = wilayah_saya() and peran_saya() = 'pengelola');

create policy jadwal_baca on jadwal for select to hiclean_app using (exists (select 1 from gang g where g.id = gang_id));
create policy jadwal_tulis on jadwal for insert to hiclean_app
  with check (peran_saya() = 'pengelola' and exists (select 1 from gang g where g.id = gang_id));
create policy jadwal_ubah on jadwal for update to hiclean_app
  using (peran_saya() = 'pengelola' and exists (select 1 from gang g where g.id = gang_id));

-- Riwayat kedatangan: warga segang, pengepul yang bertugas, dan pengelola. Tidak ada izin hapus.
create policy kunjungan_baca on kunjungan for select to hiclean_app using (
  case peran_saya()
    when 'warga' then gang_id = gang_saya()
    when 'pengepul' then saya() in (pengepul_id, pengepul_tetap_id)
    when 'pengelola' then exists (select 1 from gang g where g.id = gang_id)
    else false
  end
);
create policy kunjungan_pengepul on kunjungan for update to hiclean_app
  using (peran_saya() = 'pengepul' and pengepul_id = saya()) with check (pengepul_id = saya());
create policy kunjungan_pengelola on kunjungan for update to hiclean_app
  using (peran_saya() = 'pengelola' and exists (select 1 from gang g where g.id = gang_id));

create policy jenis_baca on jenis_barang for select to hiclean_app using (wilayah_id = wilayah_saya());
create policy jenis_tambah on jenis_barang for insert to hiclean_app with check (wilayah_id = wilayah_saya() and peran_saya() = 'pengelola');
create policy jenis_ubah on jenis_barang for update to hiclean_app using (wilayah_id = wilayah_saya() and peran_saya() = 'pengelola');

create policy harga_baca on harga for select to hiclean_app using (exists (select 1 from jenis_barang j where j.id = jenis_id));
create policy harga_tambah on harga for insert to hiclean_app with check (
  exists (select 1 from jenis_barang j where j.id = jenis_id)
  and (peran_saya() = 'pengelola' or (peran_saya() = 'pengepul' and pengepul_id = saya()))
);

create policy tanda_baca on tanda_ada for select to hiclean_app using (
  warga_id = saya() or (peran_saya() <> 'warga' and exists (select 1 from kunjungan k where k.id = kunjungan_id))
);
create policy tanda_tambah on tanda_ada for insert to hiclean_app
  with check (warga_id = saya() and exists (select 1 from kunjungan k where k.id = kunjungan_id));
create policy tanda_ubah on tanda_ada for update to hiclean_app using (warga_id = saya()) with check (warga_id = saya());
create policy tanda_hapus on tanda_ada for delete to hiclean_app using (warga_id = saya());

create policy setoran_baca on setoran for select to hiclean_app using (
  warga_id = saya() or (peran_saya() <> 'warga' and exists (select 1 from kunjungan k where k.id = kunjungan_id))
);
create policy setoran_tambah on setoran for insert to hiclean_app
  with check (peran_saya() = 'pengepul' and pengepul_id = saya());
create policy setoran_ubah on setoran for update to hiclean_app using (
  pengepul_id = saya() and exists (select 1 from kunjungan k where k.id = kunjungan_id and k.selesai_pada is null)
);

create policy item_baca on setoran_item for select to hiclean_app using (exists (select 1 from setoran s where s.id = setoran_id));
create policy item_tambah on setoran_item for insert to hiclean_app with check (
  exists (select 1 from setoran s join kunjungan k on k.id = s.kunjungan_id
          where s.id = setoran_id and s.pengepul_id = saya() and k.selesai_pada is null)
);
create policy item_hapus on setoran_item for delete to hiclean_app using (
  exists (select 1 from setoran s join kunjungan k on k.id = s.kunjungan_id
          where s.id = setoran_id and s.pengepul_id = saya() and k.selesai_pada is null)
);

create policy laporan_baca on laporan for select to hiclean_app using (exists (select 1 from setoran s where s.id = setoran_id));
create policy laporan_tambah on laporan for insert to hiclean_app
  with check (exists (select 1 from setoran s where s.id = setoran_id and s.warga_id = saya()));
create policy laporan_ubah on laporan for update to hiclean_app using (
  peran_saya() = 'pengelola' and exists (select 1 from setoran s where s.id = setoran_id)
);
