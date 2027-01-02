'use client';
import { CheckCircle, Factory, Truck } from '@phosphor-icons/react';
import { useState } from 'react';
import { angka, rupiah } from '@/lib/angka';
import { useKabar } from '../dasar/Kabar';

interface JenisStok {
  nama: string;
  berat: number;
}

const MITRA_OFFTAKER = [
  { id: 'bsi', nama: 'Bank Sampah Induk Nusantara', fokus: 'Semua material terpilah', bonus: '+22%' },
  { id: 'kertas', nama: 'Pabrik Kertas & Karton Mitra', fokus: 'Kardus & kertas', bonus: '+25%' },
  { id: 'pet', nama: 'Industri Daur Ulang Polimer', fokus: 'Botol plastik & logam', bonus: '+24%' },
] as const;

export function PenyaluranOfftaker({
  jenis,
  estimasiNilaiRp,
  feeEkosistemRp,
}: {
  jenis: JenisStok[];
  estimasiNilaiRp: number;
  feeEkosistemRp: number;
}) {
  const [pilihMitra, setPilihMitra] = useState<string>(MITRA_OFFTAKER[0].id);
  const [terjadwal, setTerjadwal] = useState(false);
  const kabari = useKabar();

  const totalKg = jenis.reduce((a, j) => a + j.berat, 0);

  function ajukanAngkut() {
    setTerjadwal(true);
    const nama = MITRA_OFFTAKER.find((m) => m.id === pilihMitra)?.nama ?? 'Mitra Offtaker';
    kabari(`Permintaan angkut stok ${angka(Math.round(totalKg))} kg dikirim ke ${nama}.`, true);
  }

  return (
    <section className="mt-8 rounded-[16px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-garis pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-semibold text-hutan">
            <Factory weight="fill" size={13} /> Rantai Pasok Offtaker
          </span>
          <h2 className="mt-2 font-sans text-[18px] font-semibold text-tinta">
            Penyaluran Stok Material ke Industri Mitra
          </h2>
          <p className="mt-0.5 text-[13px] text-abu">
            Agregasi stok terpilah dari seluruh wilayah siap disalurkan ke offtaker untuk menjaga harga stabil & membiayai platform gratis RT/RW.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[11px] font-semibold text-abu uppercase">Estimasi Nilai Penyaluran</p>
          <p className="text-[22px] font-bold text-tinta">{rupiah(estimasiNilaiRp)}</p>
          <p className="text-[11px] text-hutan font-semibold">Fee ekosistem: {rupiah(feeEkosistemRp)}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="mb-2.5 text-[12px] font-semibold text-abu uppercase">Pilih Mitra Offtaker Tujuan</p>
          <div className="grid gap-2">
            {MITRA_OFFTAKER.map((m) => {
              const aktif = pilihMitra === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPilihMitra(m.id);
                    setTerjadwal(false);
                  }}
                  className={`flex items-center justify-between gap-3 rounded-[12px] border p-3.5 text-left transition-colors ${
                    aktif ? 'border-hutan bg-[#eef8f2]' : 'border-garis bg-[#fafcfd] hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="text-[14px] font-semibold text-tinta">{m.nama}</p>
                    <p className="text-[12px] text-abu">{m.fokus}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-hutan border border-garis">
                    Spread {m.bonus}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[14px] border border-garis bg-[#fafcfd] p-4">
          <div>
            <p className="text-[12px] font-semibold text-abu uppercase">Ringkasan Muatan Siap Salur</p>
            <p className="mt-1 text-[24px] font-bold text-tinta">{angka(Math.round(totalKg * 10) / 10)} kg</p>
            <ul className="mt-3 grid gap-1.5 text-[12px]">
              {jenis.slice(0, 4).map((j) => (
                <li key={j.nama} className="flex justify-between text-abu">
                  <span>{j.nama}</span>
                  <span className="font-semibold text-tinta">{angka(j.berat)} kg</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 pt-3 border-t border-garis">
            {terjadwal ? (
              <div className="flex items-center gap-2 rounded-[10px] bg-[#eef8f2] px-3.5 py-2.5 text-[13px] font-semibold text-hutan">
                <CheckCircle weight="fill" size={18} />
                <span>Jadwal angkut offtaker terkonfirmasi</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={ajukanAngkut}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-hutan px-4 text-[13px] font-semibold text-white transition-colors hover:bg-rimba"
              >
                <Truck weight="fill" size={17} />
                <span>Jadwalkan Angkut Offtaker</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
