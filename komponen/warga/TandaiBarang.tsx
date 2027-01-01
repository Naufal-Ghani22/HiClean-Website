'use client';
import { Minus, Plus } from '@phosphor-icons/react';
import { useState, useTransition } from 'react';
import { batalkanTanda, tandai } from '@/lib/aksi/warga';
import type { Hasil } from '@/lib/aksi/hasil';
import type { Tanda } from '@/lib/data/warga';
import type { Harga } from '@/lib/data/umum';
import { tombol } from '../dasar/gaya';
import { IkonBarang } from '../dasar/IkonBarang';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

const MAKS = 20;

export function TandaiBarang({ kunjungan, tanda, harga, bisa, batas, pengepul, sebutHari }: {
  kunjungan: string; tanda: Tanda | null; harga: Harga[]; bisa: boolean; batas: string; pengepul: string; sebutHari: string;
}) {
  const [buka, setBuka] = useState(false);
  const [kantong, setKantong] = useState(1);
  const [jenis, setJenis] = useState<string[]>([]);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();

  const kirim = (aksi: () => Promise<Hasil>) => mulai(async () => {
    const h = await aksi();
    if (h.ok) setBuka(false);
    if (h.pesan) kabari(h.pesan, h.ok);
  });
  const mulaiIsi = () => { setKantong(tanda?.kantong || 1); setJenis(tanda?.jenis ?? []); setBuka(true); };
  const pilih = (id: string) => setJenis((j) => (j.includes(id) ? j.filter((x) => x !== id) : [...j, id]));
  const namaJenis = harga.filter((h) => tanda?.jenis.includes(h.id)).map((h) => h.nama).join(', ');

  return (
    <>
      {tanda && tanda.kantong > 0 ? (
        <div className="rounded-besar bg-rimba/70 p-5">
          <p className="flex items-end gap-2.5"><span className="angka text-[46px]">{tanda.kantong}</span><span className="pb-1 text-[19px] font-bold">kantong ditandai</span></p>
          {namaJenis && <p className="mt-1 text-white/80">{namaJenis}</p>}
          {bisa ? (
            <div className="mt-4 flex gap-2.5">
              <button type="button" onClick={mulaiIsi} className={tombol('aksi', 'sedang', 'flex-1')}>Ubah</button>
              <button type="button" disabled={jalan} onClick={() => kirim(() => batalkanTanda(kunjungan))} className={tombol('terang', 'sedang', 'flex-1')}>Batalkan</button>
            </div>
          ) : <p className="mt-3 font-semibold text-pucuk">Taruh di depan rumah sebelum {pengepul} datang.</p>}
        </div>
      ) : bisa ? (
        <div>
          {tanda && <p className="mb-4 text-[17px] text-white/85">Kamu menulis kosong untuk minggu ini. Kalau ternyata ada, tinggal tandai lagi.</p>}
          <div className="grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
            <button type="button" onClick={mulaiIsi} className={tombol('aksi')}>Ada barang</button>
            {!tanda && <button type="button" disabled={jalan} onClick={() => kirim(() => tandai({ kunjungan, kantong: 0, jenis: [] }))} className={tombol('terang')}>Minggu ini kosong</button>}
          </div>
          {!tanda && <p className="mt-3.5 text-white/80">Bisa ditandai sampai {batas}</p>}
        </div>
      ) : (
        <p className="rounded-besar bg-rimba/70 p-5 text-[17px]">Batas menandai sudah lewat, tapi barangmu tetap diambil. Serahkan saja waktu {pengepul} lewat.</p>
      )}

      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Kira-kira berapa kantong?">
        <div className="text-tinta">
          <div className="flex items-center justify-between rounded-besar bg-latar p-3">
            <button type="button" aria-label="Kurangi satu kantong" disabled={kantong <= 1} onClick={() => setKantong((k) => k - 1)} className="grid size-16 place-items-center rounded-sedang bg-white text-hutan hover:bg-embun disabled:opacity-40"><Minus weight="bold" size={26} /></button>
            <output className="angka pt-2 text-[64px]" aria-live="polite" aria-label={`${kantong} kantong`}>{kantong}</output>
            <button type="button" aria-label="Tambah satu kantong" disabled={kantong >= MAKS} onClick={() => setKantong((k) => k + 1)} className="grid size-16 place-items-center rounded-sedang bg-white text-hutan hover:bg-embun disabled:opacity-40"><Plus weight="bold" size={26} /></button>
          </div>
          {harga.length > 0 && (
            <fieldset className="mt-7">
              <legend className="font-rambu mb-3 text-[21px] font-extrabold">Isinya apa saja?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {harga.map((h) => {
                  const ya = jenis.includes(h.id);
                  return (
                    <label key={h.id} className={`flex min-h-[60px] cursor-pointer items-center gap-2.5 rounded-sedang px-3.5 leading-tight font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-daun ${ya ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}>
                      <input type="checkbox" checked={ya} onChange={() => pilih(h.id)} className="sr-only" />
                      <IkonBarang ikon={h.ikon} className="size-8 shrink-0" />{h.nama}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
          <p className="mt-5 text-abu">Cukup perkiraan. Berat pastinya ditimbang di depan rumah.</p>
          <button type="button" disabled={jalan} onClick={() => kirim(() => tandai({ kunjungan, kantong, jenis }))} className={tombol('aksi', 'besar', 'mt-5 w-full')}>{jalan ? 'Menyimpan' : 'Tandai ada barang'}</button>
          <p className="sr-only">Untuk jemputan {sebutHari}</p>
        </div>
      </Lembar>
    </>
  );
}
