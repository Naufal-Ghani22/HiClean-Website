'use client';
import { ArrowCounterClockwise, DeviceMobile, SlidersHorizontal } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';
import { useState, useTransition } from 'react';
import { lompat, ulangiContoh } from '@/lib/aksi/contoh';
import type { KeadaanContoh } from '@/lib/data/contoh';
import type { Peran } from '@/lib/kunjungan';
import { NAMA_HARI, hariKe, tambahHari } from '@/lib/waktu';
import { tombol } from './dasar/gaya';
import { Lembar } from './dasar/Lembar';

const TOKOH: { peran: Peran; nama: string; sebagai: string }[] = [
  { peran: 'warga', nama: 'Mbak Sari', sebagai: 'Warga' },
  { peran: 'pengepul', nama: 'Pak Slamet', sebagai: 'Pengepul' },
  { peran: 'pengelola', nama: 'Bu Ningsih', sebagai: 'Pengelola RT' },
];

interface Langkah { ke: number; teks: string; tombol?: string; aksi?: [Peran, string | null, string?] }

/** Langkah berikutnya dari alur utama, dibaca dari keadaan data sebenarnya. */
function langkahKini(k: KeadaanContoh, peran: Peran, jalur: string): Langkah {
  const diri = (p: Peran) => peran === p;
  if (k.tahap === 'besok' && !k.tiba) {
    return jalur === '/warga/riwayat'
      ? { ke: 6, teks: 'Pak Slamet tidak menekan tiba, jadi Rabu itu terbaca "Tidak datang".' }
      : { ke: 6, teks: 'Rabu lewat tanpa pengepul. Lihat apa yang tercatat.', tombol: 'Buka riwayat', aksi: ['warga', null, '/warga/riwayat'] };
  }
  if (!k.menandai && k.tahap === 'sore') {
    return diri('warga') ? { ke: 1, teks: 'Kamu Mbak Sari. Tekan "Ada barang", lalu isi kantongnya.' }
      : { ke: 1, teks: 'Alurnya mulai dari warga yang punya barang bekas.', tombol: 'Jadi Mbak Sari', aksi: ['warga', null] };
  }
  if (k.tahap === 'sore') return { ke: 2, teks: 'Barang sudah ditandai. Sekarang giliran pengepul, besok paginya.', tombol: 'Maju ke Rabu pagi', aksi: ['pengepul', 'pagi'] };
  if (!k.tiba) {
    return diri('pengepul') ? { ke: 3, teks: 'Kamu Pak Slamet. Tekan "Tiba di Gang Melati".' }
      : { ke: 3, teks: 'Rabu pagi, pengepul berangkat ke Gang Melati.', tombol: 'Jadi Pak Slamet', aksi: ['pengepul', null] };
  }
  if (!k.setoran) {
    return diri('pengepul') ? { ke: 4, teks: 'Buka rumah nomor 7, isi beratnya, lalu simpan nota.' }
      : { ke: 4, teks: 'Pak Slamet sudah tiba dan siap menimbang.', tombol: 'Jadi Pak Slamet', aksi: ['pengepul', null, `/pengepul/gang/${k.kunjungan}`] };
  }
  if (!k.dibuka) return { ke: 5, teks: 'Uang sudah dibayar. Nota yang sama muncul di HP Mbak Sari.', tombol: 'Lihat notanya', aksi: ['warga', null, `/warga/nota/${k.setoran}`] };
  if (!diri('pengelola')) return { ke: 6, teks: 'Terakhir, lihat hasilnya dari sisi pengelola RT.', tombol: 'Jadi Bu Ningsih', aksi: ['pengelola', null, '/rt'] };
  return { ke: 6, teks: 'Alur selesai. Silakan jelajahi bagian lainnya.' };
}

export function BilahContoh(k: KeadaanContoh & { peran: Peran; jam: string; ruang: string }) {
  const jalur = usePathname();
  const [buka, setBuka] = useState(false);
  const [jalan, mulai] = useTransition();
  const pergi = (a: [Peran, string | null, string?]) => mulai(async () => { setBuka(false); await lompat(...a); });
  const l = langkahKini(k, k.peran, jalur);
  const hariJemput = NAMA_HARI[hariKe(k.rabu)];
  const WAKTU = [
    { id: 'sore', nama: `${NAMA_HARI[hariKe(tambahHari(k.rabu, -1))]} sore`, ket: 'Warga menandai barang' },
    { id: 'pagi', nama: `${hariJemput} pagi`, ket: 'Pengepul berangkat' },
    { id: 'besok', nama: `${NAMA_HARI[hariKe(tambahHari(k.rabu, 1))]} pagi`, ket: 'Hari jemput sudah lewat' },
  ];
  const urut = WAKTU.findIndex((w) => w.id === k.tahap);

  return (
    <div data-bilah-contoh className={`tanpa-cetak sticky top-0 z-40 bg-tinta text-white transition-opacity ${jalan ? 'opacity-80' : ''}`} aria-busy={jalan}>
      <div className="mx-auto flex min-h-[60px] max-w-[1440px] items-center gap-3 px-4 py-2 sm:px-5">
        <div className="hidden w-[228px] shrink-0 leading-tight lg:block">
          <p className="text-[15px] font-bold">Ruang contoh</p>
          <p className="text-[13px] text-white/70">{k.jam}</p>
        </div>
        <span className="angka grid size-9 shrink-0 place-items-center rounded-[10px] bg-pucuk pt-1 text-[18px] text-tinta" aria-label={`Langkah ${l.ke} dari 6`}>{l.ke}</span>
        <p className={`min-w-0 flex-1 text-[14px] leading-snug font-semibold sm:text-[15px] ${l.aksi ? 'max-sm:sr-only' : ''}`} aria-live="polite">{l.teks}</p>
        {l.aksi && <button type="button" disabled={jalan} onClick={() => pergi(l.aksi!)} className="min-h-11 shrink-0 rounded-[12px] bg-kuning px-4 text-[15px] font-extrabold text-kopi hover:bg-[#ffd25f] disabled:opacity-60 max-sm:flex-1">{l.tombol}</button>}
        <button type="button" onClick={() => setBuka(true)} className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-white/10 hover:bg-white/20" aria-label="Atur ruang contoh: ganti peran, waktu, atau perangkat"><SlidersHorizontal weight="bold" size={20} /></button>
      </div>

      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Atur ruang contoh">
        <div className="grid gap-7 text-tinta">
          <div><p className="text-[17px] font-semibold">{l.teks}</p><p className="mt-1 text-abu">Sekarang {k.jam}</p></div>
          <section>
            <h3 className="mb-3 text-[19px]">Lihat sebagai</h3>
            <div className="grid grid-cols-3 gap-2">
              {TOKOH.map((t) => (
                <button key={t.peran} type="button" disabled={jalan} aria-pressed={k.peran === t.peran} onClick={() => pergi([t.peran, null])}
                  className={`min-h-[72px] rounded-sedang px-2 text-center leading-tight ${k.peran === t.peran ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}>
                  <b className="block text-[15px]">{t.sebagai}</b><span className={`text-[14px] ${k.peran === t.peran ? 'text-white/80' : 'text-abu'}`}>{t.nama}</span>
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-3 text-[19px]">Majukan waktu</h3>
            <div className="grid gap-2">
              {WAKTU.map((w, i) => (
                <button key={w.id} type="button" disabled={jalan || i <= urut} aria-pressed={i === urut} onClick={() => pergi([k.peran, w.id])}
                  className={`flex min-h-[56px] items-center justify-between gap-3 rounded-sedang px-4 text-left disabled:cursor-default ${i === urut ? 'bg-hutan text-white' : i < urut ? 'bg-latar text-abu/70' : 'bg-latar hover:bg-embun'}`}>
                  <b>{w.nama}</b><span className={`text-[15px] ${i === urut ? 'text-white/80' : 'text-abu'}`}>{i === urut ? 'Sekarang' : w.ket}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="flex items-center gap-5 rounded-besar bg-latar p-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG dari rute sendiri */}
            <img src={`/contoh/${k.ruang}/qr`} alt="Kode QR untuk membuka ruang contoh ini di HP" width={104} height={104} className="size-[104px] shrink-0 rounded-[12px] bg-white p-1.5" />
            <div>
              <h3 className="flex items-center gap-1.5 text-[18px]"><DeviceMobile weight="fill" size={20} className="text-hutan" /> Buka juga di HP</h3>
              <p className="mt-1 text-[15px] text-abu">Pindai untuk masuk ke ruang yang sama. Perubahan di satu layar muncul di layar lainnya.</p>
            </div>
          </section>
          <button type="button" disabled={jalan} onClick={() => mulai(async () => { setBuka(false); await ulangiContoh(); })} className={tombol('lembut')}><ArrowCounterClockwise weight="bold" size={20} /> Ulangi dari awal</button>
        </div>
      </Lembar>
    </div>
  );
}
