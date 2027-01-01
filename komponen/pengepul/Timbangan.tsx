'use client';
import { CaretLeft, CheckCircle, Plus, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { simpanNota } from '@/lib/aksi/pengepul';
import { bacaBerat, rupiah, subtotal } from '@/lib/angka';
import { KARTU, tombol } from '../dasar/gaya';
import { IkonBarang } from '../dasar/IkonBarang';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

interface Jenis { id: string; nama: string; ikon: string; perKg: number }

export function Timbangan({ kunjungan, warga, nama, noRumah, gang, kantong, harga, dugaan, lama, berikut }: {
  kunjungan: string; warga: string; nama: string; noRumah: number; gang: string; kantong: number | null; harga: Jenis[];
  dugaan: string[]; lama: { jenis_id: string; berat_kg: number }[]; berikut: { id: string; no: number; nama: string } | null;
}) {
  const awal = lama.length ? lama.map((l) => l.jenis_id) : dugaan.filter((d) => harga.some((h) => h.id === d));
  const [baris, setBaris] = useState<string[]>(awal.length ? awal : harga.slice(0, 1).map((h) => h.id));
  const [berat, setBerat] = useState<Record<string, string>>(Object.fromEntries(lama.map((l) => [l.jenis_id, String(l.berat_kg).replace('.', ',')])));
  const [tambah, setTambah] = useState(false);
  const [lunas, setLunas] = useState<number | null>(null);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const kembali = `/pengepul/gang/${kunjungan}`;

  const isi = baris.map((id) => {
    const j = harga.find((h) => h.id === id)!;
    const teks = berat[id] ?? '';
    const kg = bacaBerat(teks);
    return { j, teks, kg, salah: teks.trim() !== '' && kg === null, uang: kg ? subtotal(kg, j.perKg) : 0 };
  });
  const total = isi.reduce((a, b) => a + b.uang, 0);
  const siap = isi.some((b) => b.kg) && !isi.some((b) => b.salah);
  const sisa = harga.filter((h) => !baris.includes(h.id));

  const simpan = () => mulai(async () => {
    const h = await simpanNota({ kunjungan, warga, item: isi.filter((b) => b.kg).map((b) => ({ jenis: b.j.id, berat: b.kg! })) });
    if (h.ok) setLunas(h.total ?? total);
    else kabari(h.pesan, false);
  });

  if (lunas !== null) {
    return (
      <div className="mx-auto grid min-h-[70dvh] max-w-[560px] content-center text-center">
        <span className="animasi-timbul mx-auto grid size-20 place-items-center rounded-full bg-embun text-daun"><CheckCircle weight="fill" size={56} /></span>
        <h1 className="mt-7 text-[30px]">Serahkan ke {nama}</h1>
        <p className="angka mt-4 text-[clamp(64px,18vw,96px)]">{rupiah(lunas)}</p>
        <p className="mt-3 text-[17px] text-abu">Notanya sudah masuk ke akun rumah nomor {noRumah}.</p>
        <div className="mt-10 grid gap-2.5">
          {berikut && <Link href={`/pengepul/gang/${kunjungan}/timbang/${berikut.id}`} className={tombol('utama')}>Lanjut ke No. {berikut.no}, {berikut.nama}</Link>}
          <Link href={kembali} className={tombol(berikut ? 'polos' : 'utama')}>Kembali ke daftar rumah</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="mx-auto max-w-[620px] pb-40 lg:mx-0 lg:pb-0" onSubmit={(e) => { e.preventDefault(); if (siap) simpan(); }}>
      <Link href={kembali} className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-[12px] pr-3 pl-1 font-bold text-hutan hover:bg-embun"><CaretLeft weight="bold" size={20} /> {gang}</Link>
      <h1 className="text-[clamp(31px,4.6vw,44px)]">No. {noRumah}, {nama}</h1>
      <p className="mt-2 mb-6 text-[17px] text-abu">{kantong ? `Menandai ${kantong} kantong` : 'Tidak menandai minggu ini'}</p>

      <ul className={`${KARTU} divide-y divide-garis px-4 sm:px-6`}>
        {isi.map(({ j, teks, salah, uang }, i) => (
          <li key={j.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3.5 py-4">
            <IkonBarang ikon={j.ikon} className="size-11" />
            <label htmlFor={`b-${j.id}`} className="min-w-0"><b className="block text-[17px] leading-tight">{j.nama}</b><span className="text-[15px] text-abu">{uang ? rupiah(uang) : `${rupiah(j.perKg)} per kg`}</span></label>
            <span className="flex items-center gap-1">
              <span className={`flex items-baseline rounded-sedang border-2 bg-latar px-3.5 pt-3 pb-1.5 transition-colors focus-within:border-hutan focus-within:bg-white ${salah ? 'border-bata' : 'border-transparent'}`}>
                <input id={`b-${j.id}`} value={teks} onChange={(e) => setBerat((b) => ({ ...b, [j.id]: e.target.value }))} inputMode="decimal" autoComplete="off" placeholder="0" autoFocus={i === 0 && !lama.length} aria-invalid={salah || undefined} onFocus={(e) => e.target.select()}
                  className="angka w-[74px] bg-transparent text-right text-[30px] placeholder:text-abu/40 focus:outline-none" />
                <span className="ml-1.5 font-bold text-abu">kg</span>
              </span>
              <button type="button" aria-label={`Hapus ${j.nama}`} onClick={() => { setBaris((b) => b.filter((x) => x !== j.id)); setBerat(({ [j.id]: _, ...r }) => r); }} className="grid size-11 place-items-center rounded-full text-abu hover:bg-latar"><X weight="bold" size={18} /></button>
            </span>
            {salah && <p className="col-span-3 mt-2 font-semibold text-bata">Tulis berat seperti 1,5 atau 12.</p>}
          </li>
        ))}
        {baris.length === 0 && <li className="py-7 text-center text-abu">Pilih jenis barang yang mau ditimbang.</li>}
      </ul>
      {sisa.length > 0 && <button type="button" onClick={() => setTambah(true)} className={tombol('polos', 'besar', 'mt-2 w-full')}><Plus weight="bold" size={20} /> Tambah jenis barang</button>}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-garis bg-white px-5 pt-4 pb-[max(18px,env(safe-area-inset-bottom))] lg:static lg:mt-6 lg:rounded-besar lg:border-0 lg:p-7">
        <div className="mx-auto max-w-[620px]">
          <div className="mb-3.5 flex items-end justify-between gap-4"><span className="pb-1 text-[17px] font-semibold text-abu">Total</span><output className="angka text-[clamp(42px,11vw,58px)]" aria-live="polite">{rupiah(total)}</output></div>
          <button type="submit" disabled={!siap || jalan} className={tombol('aksi', 'besar', 'w-full')}>{jalan ? 'Menyimpan nota' : 'Simpan nota dan bayar'}</button>
        </div>
      </div>

      <Lembar buka={tambah} tutup={() => setTambah(false)} judul="Tambah jenis barang">
        <ul className="grid gap-2">
          {sisa.map((h) => (
            <li key={h.id}><button type="button" onClick={() => { setBaris((b) => [...b, h.id]); setTambah(false); setTimeout(() => document.getElementById(`b-${h.id}`)?.focus(), 60); }} className="flex min-h-16 w-full items-center gap-3.5 rounded-sedang bg-latar px-4 text-left hover:bg-embun"><IkonBarang ikon={h.ikon} className="size-10" /><b className="flex-1 text-[17px]">{h.nama}</b><span className="text-abu">{rupiah(h.perKg)}</span></button></li>
          ))}
        </ul>
      </Lembar>
    </form>
  );
}
