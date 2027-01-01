'use client';
import { ArrowDownRight } from '@phosphor-icons/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import rt from '@/public/layar/rt.webp';

const LANGKAH = [
  {
    no: '01.',
    judul: 'Daftarkan wilayah Anda',
    isi: 'Masukkan nama perumahan, RT, atau klaster beserta jumlah rumahnya. Peta rute langsung tersusun otomatis.',
  },
  {
    no: '02.',
    judul: 'Atur jadwal tetap mingguan',
    isi: 'Pilih hari dan jam jemput setiap minggu lalu tugaskan petugasnya. Kalau petugas berhalangan, penggantinya bisa ditunjuk dalam sekali klik.',
  },
  {
    no: '03.',
    judul: 'Scan QR untuk bergabung',
    isi: 'Warga cukup memindai kode QR untuk masuk ke jadwal yang tepat. Warga tanpa HP tetap bisa ikut karena petugas mencatat nomor rumahnya.',
  },
  {
    no: '04.',
    judul: 'Catatan rapi dan bisa diunduh',
    isi: 'Jam datang dan nota timbangan tersimpan aman di sistem. Pengelola bisa mengunduh rekap datanya dalam bentuk tabel Excel kapan saja.',
  },
];

/** Bagian operasional dengan header penuh di atas dan pratinjau layar produk asli di kanan. */
export function AkordeonSistem() {
  const [buka, setBuka] = useState(0);

  return (
    <section id="rt" aria-labelledby="judul-rt" className="relative scroll-mt-20 overflow-hidden bg-[#f4f6fa] px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/lingkungan.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.07] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 id="judul-rt" className="text-[clamp(32px,4.4vw,52px)] leading-[1.06] [text-wrap:normal]">
            Atur sekali,
            <br />
            <span className="text-abu/45">berjalan rapi tiap minggu.</span>
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-abu">
            Semua pengaturan jadwal, penunjukan pengganti, hingga rekap penimbangan dikelola dari satu papan kendali yang sederhana.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <div className="divide-y divide-garis border-y border-garis">
              {LANGKAH.map((item, i) => {
                const aktif = buka === i;
                return (
                  <div key={item.no} className="py-5">
                    <button
                      type="button"
                      aria-expanded={aktif}
                      onClick={() => setBuka(i)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="flex items-baseline gap-4 sm:gap-5">
                        <span className={`angka text-[15px] transition-colors ${aktif ? 'text-hutan' : 'text-abu/45'}`}>{item.no}</span>
                        <span className={`font-rambu text-[19px] font-extrabold tracking-tight transition-colors sm:text-[21px] ${aktif ? 'text-tinta' : 'text-abu'}`}>
                          {item.judul}
                        </span>
                      </span>
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all ${
                          aktif ? 'border-hutan bg-hutan text-white' : 'border-garis bg-white text-hutan'
                        }`}
                      >
                        <ArrowDownRight weight="bold" size={16} className={`transition-transform duration-200 ${aktif ? 'rotate-90' : ''}`} />
                      </span>
                    </button>
                    {aktif && (
                      <p className="mt-3 max-w-[52ch] pl-9 text-[15px] leading-relaxed text-abu sm:pl-10">
                        {item.isi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <Link
                href="/daftar/rt"
                className="inline-flex min-h-[48px] items-center rounded-full bg-hutan px-6 text-[14px] font-bold text-white transition-colors hover:bg-rimba"
              >
                Daftarkan Wilayah
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-[20px] border border-garis bg-white shadow-[0_24px_60px_-24px_rgba(15,92,66,0.18)]">
            <div className="flex items-center justify-between border-b border-garis bg-[#f8faf9] px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                <span className="size-2.5 rounded-full bg-[#febc2e]" />
                <span className="size-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[12px] font-medium text-abu">app.ecova.id/wilayah</span>
              <span className="w-8" aria-hidden="true" />
            </div>
            <Image
              src={rt}
              alt="Tampilan papan jadwal pengelola wilayah ECOVA"
              unoptimized
              sizes="(min-width: 1024px) 620px, 100vw"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
