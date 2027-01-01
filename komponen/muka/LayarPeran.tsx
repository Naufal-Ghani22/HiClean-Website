import Link from 'next/link';
import { mulaiContoh } from '@/lib/aksi/contoh';

const KARTU = [
  {
    no: '01',
    segmen: 'Warga',
    peran: 'warga',
    judul: 'Rumah Tangga',
    isi: 'ECOVA Warga menjadwalkan penjemputan rutin, penandaan material, dan nota tunai digital.',
    cta: 'Simulasi Warga',
    latar: 'bg-[#eaf3ee]',
    labelAtas: 'Jadwal Rutin',
    nilaiAtas: 'Setiap Rabu · 07.00',
    subAtas: 'Nota tunai otomatis tersimpan',
  },
  {
    no: '02',
    segmen: 'Mitra',
    peran: 'pengepul',
    judul: 'Mitra Pengumpul',
    isi: 'ECOVA Mitra memandu rute penjemputan, kalkulasi berat otomatis, dan pencatatan non-HP.',
    cta: 'Simulasi Mitra',
    latar: 'bg-[#edf1f5]',
    labelAtas: 'Rute Terarah',
    nilaiAtas: '12 titik siap jemput',
    subAtas: 'Tanpa keliling area kosong',
  },
  {
    no: '03',
    segmen: 'Pengelola',
    peran: 'pengelola',
    judul: 'Kawasan & Pemerintah',
    isi: 'ECOVA Wilayah menyatukan kontrol jadwal lintas klaster, pengganti petugas, dan unduh laporan.',
    cta: 'Pelajari Kemitraan',
    latar: 'bg-[#eef2f0]',
    labelAtas: 'Kontrol Wilayah',
    nilaiAtas: 'Pantau & Unduh Laporan',
    subAtas: 'Pantau ketepatan jadwal petugas',
  },
] as const;

/** Etalase 3 segmen ECOVA dengan panel tipografi minimalis bersih (tanpa foto AI generik). */
export function LayarPeran() {
  return (
    <section id="layar" aria-labelledby="layar-judul" className="relative scroll-mt-20 overflow-hidden bg-white px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/hero-komunitas.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 id="layar-judul" className="text-[clamp(32px,4.4vw,52px)]">
            Satu platform <span className="text-abu/45">untuk semua kalangan.</span>
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-abu">
            Menghubungkan rumah tangga, mitra pengumpul, pengelola kawasan properti, hingga instansi pemerintah dalam satu sistem.
          </p>
        </div>

        <form action={mulaiContoh} className="mt-12 grid gap-6 lg:grid-cols-3">
          {KARTU.map((k) => (
            <article
              key={k.no}
              className="group flex flex-col overflow-hidden rounded-[22px] border border-garis bg-[#f4f6fa] transition-shadow hover:shadow-[0_20px_50px_-24px_rgba(15,92,66,0.14)]"
            >
              <div className={`flex aspect-[16/10] w-full flex-col justify-between p-7 ${k.latar}`}>
                <div className="flex items-center justify-between text-[12px] font-bold tracking-wider text-hutan uppercase">
                  <span>{k.labelAtas}</span>
                  <span className="angka text-abu/60">{k.no}</span>
                </div>
                <div>
                  <p className="font-rambu text-[26px] leading-tight font-extrabold tracking-tight text-tinta">
                    {k.nilaiAtas}
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-abu">{k.subAtas}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <span className="text-[12px] font-bold tracking-wider text-hutan uppercase">{k.segmen}</span>
                  <h3 className="mt-1.5 font-sans text-[24px] font-semibold tracking-tight text-tinta">{k.judul}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-abu">{k.isi}</p>
                </div>

                {k.peran === 'pengelola' ? (
                  <Link
                    href="/mitra"
                    className="mt-7 inline-flex items-center self-start text-[15px] font-semibold text-hutan transition-colors hover:text-rimba"
                  >
                    {k.cta}
                  </Link>
                ) : (
                  <button
                    name="peran"
                    value={k.peran}
                    className="mt-7 inline-flex items-center self-start text-[15px] font-semibold text-hutan transition-colors hover:text-rimba"
                  >
                    {k.cta}
                  </button>
                )}
              </div>
            </article>
          ))}
        </form>
      </div>
    </section>
  );
}
