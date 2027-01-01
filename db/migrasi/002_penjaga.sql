-- Aturan yang tetap berlaku walaupun kode aplikasi keliru.
set search_path to hiclean;

create function saya() returns uuid language sql stable as
  $$ select nullif(current_setting('app.pengguna', true), '')::uuid $$;
create function peran_saya() returns peran language sql stable security definer set search_path = hiclean as
  $$ select peran from profil where id = saya() and aktif $$;

-- Catatan kedatangan tidak bisa dihapus, dimundurkan, atau diisi di hari lain.
create function jaga_kedatangan() returns trigger language plpgsql set search_path = hiclean as $$
begin
  if new.tiba_pada is distinct from old.tiba_pada and peran_saya() = 'pengelola' then
    raise exception 'Hanya pengepul yang bisa mencatat kedatangan' using errcode = 'HC010';
  end if;
  if old.tiba_pada is not null and new.tiba_pada is distinct from old.tiba_pada then
    raise exception 'Waktu tiba yang sudah tercatat tidak bisa diubah' using errcode = 'HC001';
  end if;
  if new.tiba_pada is not null and (new.tiba_pada at time zone 'Asia/Jakarta')::date <> new.tanggal then
    raise exception 'Kedatangan hanya bisa dicatat pada tanggal kunjungannya' using errcode = 'HC002';
  end if;
  if old.tiba_pada is not null and (new.pengepul_id <> old.pengepul_id) then
    raise exception 'Pengepul tidak bisa diganti setelah tiba' using errcode = 'HC003';
  end if;
  if new.gang_id <> old.gang_id or new.tanggal <> old.tanggal
     or (new.pengepul_tetap_id <> old.pengepul_tetap_id and (old.tiba_pada is not null or saya() is not null)) then
    raise exception 'Identitas kunjungan tidak bisa diubah' using errcode = 'HC004';
  end if;
  return new;
end $$;
create trigger jaga_kedatangan before update on kunjungan for each row execute function jaga_kedatangan();

-- Setoran hanya ada di kunjungan yang sudah tiba, untuk warga gang itu, oleh pengepul yang bertugas.
create function jaga_setoran() returns trigger language plpgsql security definer set search_path = hiclean as $$
declare k kunjungan;
begin
  select * into k from kunjungan where id = new.kunjungan_id;
  if k.tiba_pada is null then
    raise exception 'Pengepul belum menekan tiba' using errcode = 'HC005';
  end if;
  if k.pengepul_id <> new.pengepul_id then
    raise exception 'Kunjungan ini milik pengepul lain' using errcode = 'HC006';
  end if;
  if not exists (select 1 from profil p where p.id = new.warga_id and p.gang_id = k.gang_id) then
    raise exception 'Rumah ini tidak berada di gang yang dikunjungi' using errcode = 'HC007';
  end if;
  return new;
end $$;
create trigger jaga_setoran before insert or update of kunjungan_id, warga_id, pengepul_id on setoran
  for each row execute function jaga_setoran();

-- Total selalu sama dengan jumlah rinciannya. Dicek di akhir transaksi.
create function jaga_total() returns trigger language plpgsql security definer set search_path = hiclean as $$
declare
  induk uuid;
  tercatat integer;
  seharusnya integer;
begin
  if tg_table_name = 'setoran' then
    induk := new.id;
  elsif tg_op = 'DELETE' then
    induk := old.setoran_id;
  else
    induk := new.setoran_id;
  end if;
  select total into tercatat from setoran where id = induk;
  if not found then return null; end if;
  select coalesce(sum(subtotal), 0) into seharusnya from setoran_item where setoran_id = induk;
  if tercatat <> seharusnya then
    raise exception 'Total nota % tidak sama dengan rinciannya %', tercatat, seharusnya using errcode = 'HC008';
  end if;
  return null;
end $$;
create constraint trigger jaga_total_setoran after insert or update on setoran
  deferrable initially deferred for each row execute function jaga_total();
create constraint trigger jaga_total_item after insert or update or delete on setoran_item
  deferrable initially deferred for each row execute function jaga_total();

-- Jadwal dan pengganti hanya boleh menunjuk pengepul dari wilayah yang sama.
create function jaga_pengepul() returns trigger language plpgsql security definer set search_path = hiclean as $$
begin
  if not exists (
    select 1 from profil p join gang g on g.id = new.gang_id
    where p.id = new.pengepul_id and p.peran = 'pengepul' and p.wilayah_id = g.wilayah_id
  ) then
    raise exception 'Pengepul tidak terdaftar di wilayah ini' using errcode = 'HC009';
  end if;
  return new;
end $$;
create trigger jaga_pengepul_jadwal before insert or update on jadwal for each row execute function jaga_pengepul();
create trigger jaga_pengepul_kunjungan before insert or update of pengepul_id on kunjungan for each row execute function jaga_pengepul();
