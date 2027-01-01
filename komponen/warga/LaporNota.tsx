'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { bukaNota, laporkan } from '@/lib/aksi/warga';
import type { Nota } from '@/lib/data/umum';
import { ISIAN, tombol } from '../dasar/gaya';
import { PesanGagal, TombolKirim } from '../dasar/Isian';
import { Lembar } from '../dasar/Lembar';

/** Menghilangkan tanda "baru" setelah notanya sempat terbaca. */
export function TandaiDibuka({ id }: { id: string }) {
  const sudah = useRef(false);
  useEffect(() => {
    const t = setTimeout(() => { if (!sudah.current) { sudah.current = true; void bukaNota(id); } }, 1800);
    return () => clearTimeout(t);
  }, [id]);
  return null;
}

const HAL = { berat: 'Beratnya', harga: 'Harganya', uang: 'Uang yang diterima', lainnya: 'Lainnya' } as const;

export function LaporNota({ setoran, laporan }: { setoran: string; laporan: Nota['laporan'] }) {
  const [buka, setBuka] = useState(false);
  const [hasil, kirim] = useActionState(laporkan, null);
  useEffect(() => { if (hasil?.ok) setBuka(false); }, [hasil]);

  if (laporan) {
    return (
      <section className={`rounded-besar p-6 ${laporan.selesai ? 'bg-embun' : 'bg-kuning-muda'}`}>
        <h2 className="text-[23px]">{laporan.selesai ? 'Laporanmu sudah dijawab' : 'Laporanmu sedang diperiksa'}</h2>
        <p className="mt-2">Yang kamu laporkan: {HAL[laporan.hal as keyof typeof HAL].toLowerCase()}.{laporan.isi && ` "${laporan.isi}"`}</p>
        {laporan.tanggapan ? <p className="mt-4 rounded-sedang bg-white p-4"><b className="block">Jawaban pengelola RT</b>{laporan.tanggapan}</p> : <p className="mt-2 text-abu">Pengelola RT akan mencocokkannya denganmu dan pengepul.</p>}
      </section>
    );
  }
  return (
    <section>
      <h2 className="text-[23px]">Cocokkan dulu</h2>
      <p className="mt-2 max-w-[42ch] text-abu">Bandingkan berat dan uangnya dengan yang kamu terima. Kalau berbeda, pengelola RT bisa membantu memeriksanya.</p>
      <button type="button" onClick={() => setBuka(true)} className={tombol('lembut', 'besar', 'mt-5 w-full lg:w-auto')}>Ada yang tidak cocok</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Apa yang tidak cocok?">
        <form action={kirim} className="grid gap-5">
          <input type="hidden" name="setoran" value={setoran} />
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(HAL).map(([nilai, teks]) => (
              <label key={nilai} className="grid min-h-[58px] cursor-pointer place-items-center rounded-sedang bg-latar px-3 text-center leading-tight font-bold transition-colors hover:bg-embun has-checked:bg-hutan has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-daun">
                <input type="radio" name="hal" value={nilai} className="sr-only" />{teks}
              </label>
            ))}
          </div>
          <label className="block"><span className="mb-1.5 block font-bold">Ceritakan singkat</span>
            <textarea name="isi" rows={3} maxLength={300} placeholder="Misalnya, kardusnya 5 kg tapi tertulis 4 kg" className={`${ISIAN} py-3.5`} />
          </label>
          <PesanGagal hasil={hasil} />
          <TombolKirim proses="Mengirim">Kirim ke pengelola RT</TombolKirim>
        </form>
      </Lembar>
    </section>
  );
}
