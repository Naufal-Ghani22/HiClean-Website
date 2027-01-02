'use client';
import Image from 'next/image';
import { useState } from 'react';
import type { GangArena, RuteArena } from '@/lib/arena';
import latar from '@/public/foto/petang.webp';
import { ArenaRute } from '../arena/ArenaRute';

const rumah = (selesai: number[], menandai: number[], jumlah: number) => Array.from({ length: jumlah }, (_, i) => i + 1).filter((n) => n % 5 !== 0)
  .map((no) => ({ no, status: selesai.includes(no) ? 'selesai' as const : menandai.includes(no) ? 'menandai' as const : 'terdaftar' as const }));
const GANG: GangArena[] = [
  { id: 'melati', nama: 'Gang Melati', jumlah: 14, rumah: rumah([2, 7, 11, 13], [], 14) },
  { id: 'kenanga', nama: 'Gang Kenanga', jumlah: 12, rumah: rumah([1, 4], [6, 9], 12) },
  { id: 'dahlia', nama: 'Gang Dahlia', jumlah: 10, rumah: rumah([], [3, 8], 10) },
  { id: 'mawar', nama: 'Gang Mawar', jumlah: 16, rumah: [] },
  { id: 'anggrek', nama: 'Gang Anggrek', jumlah: 12, rumah: [] },
];
const RUTE: RuteArena[] = [{
  id: 'slamet', nama: 'Pak Slamet',
  titik: [
    { gang: 'melati', kunjungan: 'melati', nama: 'Gang Melati', jam: '07.00', status: 'selesai', ringkas: '4 rumah ditimbang' },
    { gang: 'kenanga', kunjungan: 'kenanga', nama: 'Gang Kenanga', jam: '08.00', status: 'tiba', ringkas: '2 dari 4 rumah ditimbang' },
    { gang: 'dahlia', kunjungan: 'dahlia', nama: 'Gang Dahlia', jam: '09.00', status: 'menunggu', ringkas: '2 rumah, 3 kantong' },
  ],
}];
const MINGGU = ['5 Nov', '12 Nov', '19 Nov', '26 Nov', '3 Des', '10 Des', '17 Des', '24 Des'];
const KEJADIAN: Record<number, { rupa: string; teks: string }> = {
  3: { rupa: 'bg-bata', teks: 'Tidak datang. Kejadiannya tersimpan dan terbaca seluruh gang.' },
  4: { rupa: 'bg-kuning', teks: 'Pak Slamet sakit, digantikan Pak Yanto.' },
};

/** Peta yang sama dengan yang dipakai petugas, diisi data contoh. Bisa digeser, diperbesar, dan dijalankan. */
export function PetaMuka() {
  const [pilih, setPilih] = useState(3);
  const k = KEJADIAN[pilih] ?? { rupa: 'bg-daun', teks: 'Pak Slamet datang sesuai jadwal.' };
  return (
    <section id="rute" aria-labelledby="judul-peta" className="relative scroll-mt-12 overflow-hidden bg-latar px-5 py-20 sm:px-8 lg:py-32">
      <Image src={latar} alt="" aria-hidden="true" fill sizes="100vw" className="foto-samar object-cover" />
      <div className="relative mx-auto max-w-[1240px]">
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2 lg:items-end">
          <h2 id="judul-peta" className="text-[clamp(36px,5vw,64px)] leading-[1]">Satu rute, terlihat sampai depan rumah</h2>
          <p className="max-w-[46ch] text-[18px] text-abu lg:pb-1.5">Putar rutenya, geser petanya, atau sentuh satu rumah. Rumah kuning ada barangnya, rumah hijau sudah ditimbang.</p>
        </div>
        <div className="mt-10"><ArenaRute gang={GANG} rute={RUTE} tinggi="h-[400px] sm:h-[540px]" keterangan="Denah contoh rute Pak Slamet: Gang Melati pukul 07.00, Gang Kenanga pukul 08.00, Gang Dahlia pukul 09.00." /></div>
        <div className="mt-16 grid gap-x-16 gap-y-7 lg:mt-24 lg:grid-cols-2 lg:items-center">
          <div><h3 className="text-[clamp(28px,3.4vw,42px)]">Tidak datang pun tercatat</h3><p className="mt-3 max-w-[46ch] text-[18px] text-abu">Catatan kedatangan dibuat oleh sistem. Petugas dan pengelola tidak bisa menghapusnya.</p></div>
          <div>
            <ol className="grid grid-cols-8 gap-1.5 sm:gap-2.5">{MINGGU.map((m, i) => <li key={m}><button type="button" onClick={() => setPilih(i)} onMouseEnter={() => setPilih(i)} onFocus={() => setPilih(i)} aria-pressed={pilih === i} aria-label={`Rabu, ${m}`} className={`block aspect-square w-full rounded-[12px] transition-transform duration-200 ease-rem sm:rounded-[18px] ${KEJADIAN[i]?.rupa ?? 'bg-daun'} ${pilih === i ? '-translate-y-2' : ''}`} /></li>)}</ol>
            <p aria-live="polite" className="mt-5 flex min-h-[54px] gap-3 text-[17px]"><b className="whitespace-nowrap">Rabu, {MINGGU[pilih]}</b><span className="text-abu">{k.teks}</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
