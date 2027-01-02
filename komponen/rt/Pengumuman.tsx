'use client';
import { Plus, X } from '@phosphor-icons/react';
import { useActionState, useEffect, useState, useTransition } from 'react';
import { hapusPengumuman, umumkan } from '@/lib/aksi/rt';
import { ISIAN, tombol } from '../dasar/gaya';
import { PesanGagal, TombolKirim } from '../dasar/Isian';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

const PILIH = 'grid min-h-12 cursor-pointer place-items-center rounded-kecil bg-latar px-3 text-center font-bold transition-colors hover:bg-embun has-checked:bg-hutan has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-daun';

export function TulisPengumuman({ gang }: { gang: { id: string; nama: string }[] }) {
  const [buka, setBuka] = useState(false);
  const [hasil, kirim] = useActionState(umumkan, null);
  const kabari = useKabar();
  useEffect(() => { if (hasil?.ok) { kabari(hasil.pesan ?? 'Pengumuman terkirim'); setBuka(false); } }, [hasil]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol('lembut', 'sedang')}><Plus weight="bold" size={18} /> Tulis</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Pengumuman baru">
        <form action={kirim} className="grid gap-5">
          <label className="block"><span className="mb-1.5 block font-bold">Isi</span><textarea name="isi" rows={3} maxLength={200} required placeholder="Rabu ini Pak Slamet datang pukul 08.00 karena ada perbaikan jalan." className={`${ISIAN} py-3.5`} /></label>
          <label className="block"><span className="mb-1.5 block font-bold">Untuk</span><select name="gang" defaultValue="" className={ISIAN}><option value="">Semua gang</option>{gang.map((g) => <option key={g.id} value={g.id}>{g.nama}</option>)}</select></label>
          <fieldset><legend className="mb-1.5 font-bold">Tampil selama</legend><div className="grid grid-cols-3 gap-2">{[[1, 'Besok'], [7, '1 minggu'], [30, '1 bulan']].map(([h, t]) => <label key={h} className={PILIH}><input type="radio" name="hari" value={h} defaultChecked={h === 7} className="sr-only" />{t}</label>)}</div></fieldset>
          <PesanGagal hasil={hasil} />
          <TombolKirim proses="Mengirim">Tampilkan ke warga</TombolKirim>
        </form>
      </Lembar>
    </>
  );
}

export function HapusPengumuman({ id }: { id: string }) {
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  return <button type="button" aria-label="Hapus pengumuman" disabled={jalan} onClick={() => mulai(async () => { const h = await hapusPengumuman(id); if (h.pesan) kabari(h.pesan, h.ok); })} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-kuning/40 disabled:opacity-50"><X weight="bold" size={18} /></button>;
}
