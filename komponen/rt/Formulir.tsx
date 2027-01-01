'use client';
import { DotsThree, Plus } from '@phosphor-icons/react';
import { useActionState, useEffect, useState, useTransition } from 'react';
import { aturUlangSandi, keluarkanWarga, selesaikanLaporan, tambahJenis, tambahPengepul } from '@/lib/aksi/rt';
import type { Hasil } from '@/lib/aksi/hasil';
import { ISIAN, tombol } from '../dasar/gaya';
import { Isian, PesanGagal, TombolKirim } from '../dasar/Isian';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

/** Menutup lembar dan memberi kabar setelah formulir berhasil. */
function useSelesai(hasil: Hasil | null, tutup: () => void) {
  const kabari = useKabar();
  useEffect(() => { if (hasil?.ok) { if (hasil.pesan) kabari(hasil.pesan); tutup(); } }, [hasil]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function TambahJenis() {
  const [buka, setBuka] = useState(false);
  const [hasil, kirim] = useActionState(tambahJenis, null);
  useSelesai(hasil, () => setBuka(false));
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol('utama', 'sedang')}><Plus weight="bold" size={18} /> Tambah jenis barang</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Jenis barang baru">
        <form action={kirim} className="grid gap-4"><Isian label="Nama barang" name="nama" placeholder="Tembaga" hasil={hasil} required /><PesanGagal hasil={hasil} kolom={['nama']} /><TombolKirim>Tambah</TombolKirim></form>
      </Lembar>
    </>
  );
}

export function TambahPengepul() {
  const [buka, setBuka] = useState(false);
  const [hasil, kirim] = useActionState(tambahPengepul, null);
  useSelesai(hasil, () => setBuka(false));
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol('utama', 'sedang')}><Plus weight="bold" size={18} /> Tambah pengepul</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Pengepul baru">
        <form action={kirim} className="grid gap-4">
          <Isian label="Nama panggilan" name="nama" placeholder="Pak Slamet" hasil={hasil} required />
          <Isian label="Nama akun" name="nama_akun" placeholder="pak.slamet" autoCapitalize="none" autoComplete="off" bantu="Dipakai untuk masuk" hasil={hasil} required />
          <Isian label="Kata sandi awal" name="sandi" type="text" autoComplete="off" bantu="Minimal 8 karakter. Sampaikan langsung ke orangnya, nanti bisa diganti." hasil={hasil} required />
          <PesanGagal hasil={hasil} kolom={['nama', 'nama_akun', 'sandi']} />
          <TombolKirim>Buat akun</TombolKirim>
        </form>
      </Lembar>
    </>
  );
}

export function AturOrang({ id, nama, warga = false }: { id: string; nama: string; warga?: boolean }) {
  const [buka, setBuka] = useState(false);
  const [yakin, setYakin] = useState(false);
  const [sandi, setSandi] = useState<{ akun: string; sandi: string } | null>(null);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const tutup = () => { setBuka(false); setYakin(false); setSandi(null); };
  const reset = () => mulai(async () => {
    const h = await aturUlangSandi(id);
    if (h.ok) setSandi({ akun: h.akun!, sandi: h.sandi! }); else kabari(h.pesan, false);
  });
  const keluarkan = () => mulai(async () => {
    const h = await keluarkanWarga(id);
    if (h.pesan) kabari(h.pesan, h.ok);
    if (h.ok) tutup();
  });
  return (
    <>
      <button type="button" aria-label={`Atur ${nama}`} onClick={() => setBuka(true)} className="grid size-11 shrink-0 place-items-center rounded-full text-hutan hover:bg-embun"><DotsThree weight="bold" size={26} /></button>
      <Lembar buka={buka} tutup={tutup} judul={nama}>
        {sandi ? (
          <div>
            <p>Sampaikan ini langsung ke {nama}. Sandinya hanya muncul sekali.</p>
            <dl className="mt-5 grid gap-3 rounded-besar bg-embun p-5 text-[17px]"><div className="flex justify-between gap-4"><dt className="text-abu">Nama akun</dt><dd className="font-bold select-all">{sandi.akun}</dd></div><div className="flex items-center justify-between gap-4"><dt className="text-abu">Sandi sementara</dt><dd className="angka pt-1 text-[26px] select-all">{sandi.sandi}</dd></div></dl>
            <button type="button" onClick={tutup} className={tombol('utama', 'besar', 'mt-6 w-full')}>Sudah kusampaikan</button>
          </div>
        ) : yakin ? (
          <div>
            <p className="text-[17px] text-abu">{nama} tidak bisa masuk lagi dan nomor rumahnya bisa dipakai penghuni baru. Nota lamanya tetap tersimpan.</p>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2"><button type="button" onClick={() => setYakin(false)} className={tombol('lembut')}>Tidak jadi</button><button type="button" disabled={jalan} onClick={keluarkan} className={tombol('bahaya')}>Keluarkan</button></div>
          </div>
        ) : (
          <div className="grid gap-2.5">
            <button type="button" disabled={jalan} onClick={reset} className={tombol('lembut')}>{jalan ? 'Membuat sandi' : 'Lupa sandi, buat yang baru'}</button>
            {warga && <button type="button" onClick={() => setYakin(true)} className={tombol('bahaya')}>Keluarkan dari gang</button>}
          </div>
        )}
      </Lembar>
    </>
  );
}

export function JawabLaporan({ id }: { id: string }) {
  const [hasil, kirim] = useActionState(selesaikanLaporan, null);
  useSelesai(hasil, () => {});
  return (
    <form action={kirim} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      <label className="block"><span className="mb-1.5 block font-bold">Hasil pemeriksaan</span><textarea name="tanggapan" rows={2} maxLength={300} required placeholder="Sudah ditimbang ulang bersama Pak Rudi, selisihnya dibayar." className={`${ISIAN} py-3.5`} /></label>
      <PesanGagal hasil={hasil} />
      <TombolKirim proses="Mengirim">Kirim jawaban</TombolKirim>
    </form>
  );
}
