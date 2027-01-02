-- Catatan lapangan: bantu angkat, titip, rumah dilewati, konfirmasi petugas, kas gang, dan pengumuman.
-- Semuanya tersimpan di sini supaya tiga pihak membaca catatan yang sama.
set search_path to hiclean;

-- Titik gang di peta sungguhan. Diisi pengelola dari lokasi HP-nya, dipakai untuk navigasi dan mengukur jarak saat tiba.
alter table gang
  add column lat double precision check (lat between -90 and 90),
  add column lng double precision check (lng between -180 and 180),
  add constraint titik_lengkap check ((lat is null) = (lng is null));

alter table profil add column patokan text not null default '' check (length(patokan) <= 80);

-- Yang disimpan hanya jarak ke titik gang. Koordinat petugas tidak ikut dicatat.
alter table kunjungan
  add column konfirmasi_pada timestamptz,
  add column alasan text not null default '' check (length(alasan) <= 120),
  add column tiba_jarak_m integer check (tiba_jarak_m >= 0);

alter table tanda_ada
  add column bantu_angkat boolean not null default false,
  add column titip_no smallint check (titip_no between 1 and 99),
  add column catatan text not null default '' check (length(catatan) <= 120);

alter table setoran add column disetujui_pada timestamptz;

-- Rumah yang sudah menandai tetapi tidak jadi dijemput, beserta sebabnya.
create table lewat (
  id uuid primary key default gen_random_uuid(),
  kunjungan_id uuid not null references kunjungan on delete cascade,
  warga_id uuid not null references profil on delete cascade,
  alasan text not null check (length(alasan) between 3 and 80),
  dibuat timestamptz not null,
  unique (kunjungan_id, warga_id)
);

-- Kas gang. Masuk dari sebagian hasil nota warga, keluar untuk keperluan gang.
create table kas_gang (
  id uuid primary key default gen_random_uuid(),
  gang_id uuid not null references gang on delete cascade,
  setoran_id uuid unique references setoran on delete cascade,
  jumlah integer not null check (jumlah <> 0),
  keperluan text not null default '' check (length(keperluan) <= 80),
  dibuat timestamptz not null,
  diterima_pada timestamptz,
  check ((jumlah > 0) = (setoran_id is not null)),
  check (jumlah > 0 or length(keperluan) >= 3)
);
create index kas_gang_gang on kas_gang (gang_id, dibuat desc);

create table pengumuman (
  id uuid primary key default gen_random_uuid(),
  wilayah_id uuid not null references wilayah on delete cascade,
  gang_id uuid references gang on delete cascade,
  isi text not null check (length(isi) between 5 and 200),
  dibuat timestamptz not null,
  sampai date not null
);
create index pengumuman_wilayah on pengumuman (wilayah_id, sampai);

create function saldo_kas(g uuid) returns integer language sql stable security definer set search_path = hiclean as
  $$ select coalesce(sum(k.jumlah), 0)::integer from kas_gang k join gang x on x.id = k.gang_id
     where k.gang_id = g and k.diterima_pada is not null and x.wilayah_id = wilayah_saya() $$;

-- Sedekah paling besar senilai notanya, dari warga pemilik nota. Kas tidak boleh minus.
create function jaga_kas() returns trigger language plpgsql security definer set search_path = hiclean as $$
declare s record;
begin
  if saya() is null then return new; end if;
  if new.jumlah > 0 then
    select n.total, n.warga_id, k.gang_id into s from setoran n join kunjungan k on k.id = n.kunjungan_id where n.id = new.setoran_id;
    if s.gang_id is distinct from new.gang_id or new.jumlah > s.total then
      raise exception 'Jumlahnya melebihi nilai nota' using errcode = 'HC011';
    end if;
    if tg_op = 'UPDATE' and (new.jumlah <> old.jumlah or new.gang_id <> old.gang_id or old.diterima_pada is not null) then
      raise exception 'Catatan kas yang sudah masuk tidak bisa diubah' using errcode = 'HC012';
    end if;
  else
    if tg_op = 'UPDATE' then raise exception 'Catatan kas yang sudah masuk tidak bisa diubah' using errcode = 'HC012'; end if;
    perform pg_advisory_xact_lock(hashtext(new.gang_id::text));
    if saldo_kas(new.gang_id) + new.jumlah < 0 then
      raise exception 'Kas gang tidak cukup' using errcode = 'HC013';
    end if;
  end if;
  return new;
end $$;
create trigger jaga_kas before insert or update on kas_gang for each row execute function jaga_kas();

-- Rumah hanya bisa dilewati saat petugas sedang di gang itu, dan rumah yang sudah ditimbang tidak bisa dilewati.
create function jaga_lewat() returns trigger language plpgsql security definer set search_path = hiclean as $$
declare k kunjungan;
begin
  select * into k from kunjungan where id = new.kunjungan_id;
  if k.tiba_pada is null or not exists (select 1 from profil p where p.id = new.warga_id and p.gang_id = k.gang_id) then
    raise exception 'Rumah hanya bisa dilewati setelah kamu tiba di gangnya' using errcode = 'HC014';
  end if;
  if exists (select 1 from setoran s where s.kunjungan_id = k.id and s.warga_id = new.warga_id) then
    raise exception 'Rumah ini sudah ditimbang' using errcode = 'HC015';
  end if;
  return new;
end $$;
create trigger jaga_lewat before insert or update on lewat for each row execute function jaga_lewat();
-- Rumah yang akhirnya ditimbang tidak lagi tercatat dilewati.
create function hapus_lewat() returns trigger language plpgsql security definer set search_path = hiclean as $$
begin
  delete from lewat where kunjungan_id = new.kunjungan_id and warga_id = new.warga_id;
  return null;
end $$;
create trigger hapus_lewat after insert on setoran for each row execute function hapus_lewat();

create function setujui_nota(s uuid, pada timestamptz) returns boolean language plpgsql security definer set search_path = hiclean as $$
begin
  update setoran set disetujui_pada = pada, dibuka_pada = coalesce(dibuka_pada, pada)
    where id = s and warga_id = saya() and disetujui_pada is null
      and not exists (select 1 from laporan l where l.setoran_id = s and l.selesai_pada is null);
  return found;
end $$;

-- Warga tahu berapa rumah di depannya tanpa tahu rumah siapa.
create function antrean_sebelum(k uuid) returns integer language sql stable security definer set search_path = hiclean as
  $$ select count(*)::integer from tanda_ada t join profil w on w.id = t.warga_id join profil aku on aku.id = saya()
     where t.kunjungan_id = k and t.kantong > 0 and w.gang_id = aku.gang_id and w.no_rumah < aku.no_rumah
       and not exists (select 1 from setoran s where s.kunjungan_id = k and s.warga_id = t.warga_id)
       and not exists (select 1 from lewat l where l.kunjungan_id = k and l.warga_id = t.warga_id) $$;

-- Urutan gang pada hari itu untuk petugas yang sama. Dipakai peta warga, tanpa satu pun data rumah.
create function rute_kunjungan(k uuid) returns table (gang_id uuid, jam time, tiba_pada timestamptz, selesai_pada timestamptz)
  language sql stable security definer set search_path = hiclean as
  $$ select v.gang_id, v.jam, v.tiba_pada, v.selesai_pada from kunjungan a join kunjungan v on v.pengepul_id = a.pengepul_id and v.tanggal = a.tanggal
       join gang g on g.id = v.gang_id
     where a.id = k and a.gang_id = gang_saya() and g.wilayah_id = wilayah_saya() order by v.jam, g.urutan $$;

alter table lewat enable row level security;
alter table kas_gang enable row level security;
alter table pengumuman enable row level security;

grant update (patokan) on profil to hiclean_app;
grant update (konfirmasi_pada, alasan, tiba_jarak_m) on kunjungan to hiclean_app;
grant select, insert, delete on lewat, kas_gang, pengumuman to hiclean_app;
grant update (alasan, dibuat) on lewat to hiclean_app;
grant update (diterima_pada) on kas_gang to hiclean_app;

create policy lewat_baca on lewat for select to hiclean_app using (
  warga_id = saya() or (peran_saya() <> 'warga' and exists (select 1 from kunjungan k where k.id = kunjungan_id))
);
create policy lewat_tambah on lewat for insert to hiclean_app with check (
  peran_saya() = 'pengepul' and exists (select 1 from kunjungan k where k.id = kunjungan_id and k.pengepul_id = saya() and k.selesai_pada is null)
);
create policy lewat_ubah on lewat for update to hiclean_app using (
  peran_saya() = 'pengepul' and exists (select 1 from kunjungan k where k.id = kunjungan_id and k.pengepul_id = saya() and k.selesai_pada is null)
);
create policy lewat_hapus on lewat for delete to hiclean_app using (
  peran_saya() = 'pengepul' and exists (select 1 from kunjungan k where k.id = kunjungan_id and k.pengepul_id = saya() and k.selesai_pada is null)
);

-- Warga melihat sedekahnya sendiri dan semua pengeluaran gangnya. Sedekah tetangga tidak terlihat.
create policy kas_baca on kas_gang for select to hiclean_app using (
  case peran_saya()
    when 'warga' then gang_id = gang_saya() and (jumlah < 0 or exists (select 1 from setoran s where s.id = setoran_id and s.warga_id = saya()))
    when 'pengelola' then exists (select 1 from gang g where g.id = gang_id)
    else false
  end
);
create policy kas_warga on kas_gang for insert to hiclean_app with check (
  peran_saya() = 'warga' and jumlah > 0 and diterima_pada is null and gang_id = gang_saya()
  and exists (select 1 from setoran s where s.id = setoran_id and s.warga_id = saya())
);
create policy kas_keluar on kas_gang for insert to hiclean_app with check (
  peran_saya() = 'pengelola' and jumlah < 0 and exists (select 1 from gang g where g.id = gang_id)
);
create policy kas_terima on kas_gang for update to hiclean_app using (
  peran_saya() = 'pengelola' and jumlah > 0 and exists (select 1 from gang g where g.id = gang_id)
);
create policy kas_batal on kas_gang for delete to hiclean_app using (
  peran_saya() = 'warga' and diterima_pada is null and exists (select 1 from setoran s where s.id = setoran_id and s.warga_id = saya())
);

create policy pengumuman_baca on pengumuman for select to hiclean_app using (
  wilayah_id = wilayah_saya() and (gang_id is null or peran_saya() <> 'warga' or gang_id = gang_saya())
);
create policy pengumuman_tambah on pengumuman for insert to hiclean_app with check (
  peran_saya() = 'pengelola' and wilayah_id = wilayah_saya() and (gang_id is null or exists (select 1 from gang g where g.id = gang_id))
);
create policy pengumuman_hapus on pengumuman for delete to hiclean_app using (peran_saya() = 'pengelola' and wilayah_id = wilayah_saya());
