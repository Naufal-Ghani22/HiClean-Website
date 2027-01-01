import Image from 'next/image';
import materialDetail from '@/public/gambar/material-detail.jpg';

const KOMITMEN = [
  {
    judul: 'Kepastian hari jemput',
    isi: 'Setiap zona memiliki satu hari tetap setiap minggu sehingga warga tidak lagi menumpuk barang tanpa kejelasan.',
  },
  {
    judul: 'Harga terbuka di muka',
    isi: 'Tarif material terpasang secara transparan di akun warga dan poster wilayah sebelum proses penimbangan dimulai.',
  },
  {
    judul: 'Nota digital permanen',
    isi: 'Setiap transaksi tunai langsung tercatat dengan rincian berat dan waktu kedatangan yang tidak dapat diubah sepihak.',
  },
  {
    judul: 'Jejak material terukur',
    isi: 'Pengelola kawasan dan pemerintah daerah memperoleh data berat material terpilah yang rapi dan siap diunduh ke tabel Excel.',
  },
];

/** Bagian branding ECOVA pengganti kalkulator di halaman utama. */
export function DampakBranding() {
  return (
    <section aria-labelledby="judul-branding" className="relative overflow-hidden bg-[#f4f6fa] px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/rumah-warga.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-[#e7ece9] shadow-[0_24px_60px_-24px_rgba(15,92,66,0.18)]">
            <Image
              src={materialDetail}
              alt="Material daur ulang terkemas rapi di pusat sortir modern ECOVA"
              fill
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <h2 id="judul-branding" className="text-[clamp(32px,4.2vw,48px)]">
              <span className="text-abu/45">Transparansi yang</span> membangun kebiasaan.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-abu">
              ECOVA dirancang untuk mengubah penjemputan barang bekas menjadi infrastruktur lingkungan yang pasti, tepercaya, dan bernilai ekonomi bagi semua pihak.
            </p>

            <div className="mt-8 grid gap-5 border-t border-garis pt-7 sm:grid-cols-2">
              {KOMITMEN.map((k) => (
                <div key={k.judul}>
                  <h3 className="font-sans text-[16px] font-semibold text-tinta">{k.judul}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-abu">{k.isi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
