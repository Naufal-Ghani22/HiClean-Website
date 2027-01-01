'use client';
import { useState, useTransition } from 'react';
import { tunjukPengganti } from '@/lib/aksi/rt';
import { hariTanggal } from '@/lib/waktu';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

export function Pengganti({ kunjungan, nama, idLama, petugas }: { kunjungan: { id: string; gang: string; tanggal: string }[]; nama: string; idLama: string[]; petugas: { id: string; nama: string }[] }) {
  const [buka, setBuka] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const pilihan = petugas.filter((x) => !idLama.includes(x.id));
  const tunjuk = (b: { id: string; nama: string }) => mulai(async () => {
    for (const k of kunjungan) {
      const h = await tunjukPengganti(k.id, b.id);
      if (!h.ok) return kabari(h.pesan, false);
    }
    setBuka(false);
    kabari(`${b.nama} bertugas, warga sudah bisa melihatnya`);
  });
  const gang = kunjungan.map((k) => k.gang).join(' dan ');
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-besar bg-hutan p-6 text-white">
      <div><h2 className="text-[23px]">{nama} berhalangan</h2><p className="mt-1 text-white/85">{hariTanggal(kunjungan[0]!.tanggal)} | {gang}</p></div>
      <button type="button" onClick={() => setBuka(true)} className={tombol('aksi', 'sedang')}>Pilih pengganti</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Siapa yang menggantikan?">
        <p className="mb-5 text-abu">Hanya untuk {hariTanggal(kunjungan[0]!.tanggal)}. Jadwal tetap dan harganya tidak berubah.</p>
        {pilihan.length ? (
          <ul className="grid gap-2">{pilihan.map((b) => <li key={b.id}><button type="button" disabled={jalan} onClick={() => tunjuk(b)} className="flex min-h-16 w-full items-center justify-between rounded-sedang bg-latar px-5 text-left text-[17px] font-bold transition-colors hover:bg-embun disabled:opacity-60">{b.nama}<span className="text-hutan">Tunjuk</span></button></li>)}</ul>
        ) : <p className="rounded-sedang bg-kuning-muda p-5">Belum ada pengepul lain. Daftarkan dulu di halaman Warga.</p>}
      </Lembar>
    </div>
  );
}
