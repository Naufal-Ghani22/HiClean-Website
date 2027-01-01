import { CaretDown } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { AkordeonSistem } from '@/komponen/muka/AkordeonSistem';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { Cerita } from '@/komponen/muka/Cerita';
import { DampakBranding } from '@/komponen/muka/DampakBranding';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import { KeunggulanEcova } from '@/komponen/muka/KeunggulanEcova';
import { LayarPeran } from '@/komponen/muka/LayarPeran';
import { PaketHarga } from '@/komponen/muka/PaketHarga';

/** Tanggal di deret contoh mengikuti minggu berjalan. */
export const revalidate = 86_400;

const TANYA = [
  ['Siapa mitra pengumpul yang bertugas di lapangan?', 'Mitra pengumpul atau bank sampah terverifikasi yang didaftarkan oleh pengurus lingkungan atau pengelola kawasan, sehingga identitas petugas tercatat jelas sebelum penjemputan.'],
  ['Di wilayah mana saja ECOVA dapat digunakan?', 'Di seluruh Indonesia. Pengurus RT/RW, pengelola perumahan, apartemen, maupun pemerintah daerah dapat mengaktifkan jadwal operasional sesuai zona masing-masing.'],
  ['Bagaimana jika pada minggu tertentu tidak ada material?', 'Pengguna dapat menandai status kosong di akun atau tidak mengeluarkan barang. Petugas tetap menjalankan rute terjadwal tanpa penalti bagi warga.'],
  ['Bagaimana penanganan jika petugas berhalangan?', 'Petugas melaporkan kendala melalui sistem, lalu pengelola wilayah menunjuk petugas pengganti untuk sesi tersebut dengan tarif material yang tetap berlaku.'],
  ['Apakah penghuni tanpa ponsel pintar tetap bisa berpartisipasi?', 'Bisa. Petugas mencatat nomor unit rumah saat penimbangan berlangsung, dan riwayat transaksi tersebut otomatis terhubung jika akun didaftarkan kemudian.'],
  ['Bagaimana mekanisme jika terjadi selisih timbangan?', 'Setiap nota memiliki tombol laporan ketidaksesuaian. Pengelola wilayah dapat mencocokkan catatan dengan petugas dan menyimpan penyelesaiannya langsung di riwayat nota.'],
];

function Tanya() {
  return (
    <section id="tanya" aria-labelledby="judul-tanya" className="relative scroll-mt-20 overflow-hidden bg-[#f4f6fa] px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/tentang-arsitektur.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <h2 id="judul-tanya" className="text-[clamp(32px,4.2vw,48px)]">
            <span className="text-abu/45">Pertanyaan yang sering</span> diajukan.
          </h2>
          <p className="mt-4 max-w-[36ch] text-[16px] text-abu">
            Masih ada pertanyaan soal penerapan di RT, kawasan, atau instansi Anda? Hubungi tim kami melalui{' '}
            <Link href="/mitra" className="font-semibold text-hutan underline underline-offset-4">
              halaman kemitraan
            </Link>
            .
          </p>
        </div>

        <div className="divide-y divide-garis border-y border-garis">
          {TANYA.map(([t, j]) => (
            <details key={t} name="tanya" className="group">
              <summary className="flex min-h-[70px] list-none items-center justify-between gap-5 py-4 text-[17px] font-bold sm:text-[18px] [&::-webkit-details-marker]:hidden">
                {t}
                <CaretDown weight="bold" size={18} className="shrink-0 text-hutan transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-[64ch] pb-5 text-[15px] leading-relaxed text-abu">{j}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Muka() {
  return (
    <>
      <BilahAtas />
      <main>
        <Cerita />
        <LayarPeran />
        <AkordeonSistem />
        <KeunggulanEcova />
        <DampakBranding />
        <PaketHarga />
        <Tanya />
      </main>
      <KakiPerusahaan />
    </>
  );
}
