import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import gedungEcova from '@/public/gambar/gedung-ecova.png';
import pusatOperasional3d from '@/public/gambar/pusat-operasional-3d.png';

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description: 'Visi, misi, prinsip operasional, dan arsitektur keamanan PT Ecova Lingkungan Nusantara.',
};

const PRINSIP = [
  {
    no: '01',
    judul: 'Kepastian Jadwal',
    isi: 'Hambatan terbesar daur ulang rumah tangga bukan kurangnya material, melainkan ketidakpastian waktu jemput. ECOVA mengunci satu hari tetap per wilayah agar kebiasaan memilah terbentuk alami.',
  },
  {
    no: '02',
    judul: 'Inklusif untuk Semua Kalangan',
    isi: 'Teknologi tidak boleh menyingkirkan warga yang tidak memakai ponsel pintar. Petugas tetap mencatat nomor unit rumah saat penimbangan dan seluruh notanya tersimpan rapi.',
  },
  {
    no: '03',
    judul: 'Transparansi Tiga Arah',
    isi: 'Warga, mitra pengumpul, dan pengelola wilayah membaca catatan kedatangan serta timbangan yang sama sehingga akuntabilitas berjalan tanpa perdebatan.',
  },
];

const KEAMANAN = [
  'Setiap akun penghuni hanya dapat membuka nota rumahnya sendiri sehingga privasi transaksi tiap keluarga tetap terjaga.',
  'Jam tiba petugas dicatat langsung oleh sistem pada saat mulai keliling dan tidak dapat dimundurkan oleh siapa pun.',
  'Total rupiah pada nota dicocokkan otomatis dengan rincian berat barang dan terkunci setelah kunjungan wilayah selesai.',
  'Kata sandi dan sesi masuk dilindungi enkripsi acak serta pembatasan percobaan masuk untuk mencegah penyalahgunaan akun.',
];

export default function HalamanTentang() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white">
        <section className="relative overflow-hidden px-5 py-20 sm:px-8 lg:py-24">
          <img src="/gambar/tentang-arsitektur.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.07] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div>
              <h1 className="max-w-[16ch] text-[clamp(38px,5vw,62px)] leading-[1.02]">
                Infrastruktur daur ulang <span className="text-abu/45">yang bisa diandalkan.</span>
              </h1>
              <p className="mt-6 max-w-[50ch] text-[18px] leading-relaxed text-abu">
                PT Ecova Lingkungan Nusantara lahir dari pengamatan di permukiman Indonesia: mayoritas sampah rumah tangga sebenarnya bernilai ekonomi, namun rantai jemputnya berjalan tanpa jadwal dan tanpa catatan.
              </p>
              <p className="mt-4 max-w-[50ch] text-[16px] leading-relaxed text-abu">
                Misi kami adalah menghadirkan kepastian operasional bagi warga, efisiensi rute bagi mitra pengumpul, serta data terstruktur bagi pengelola kawasan dan pemerintah daerah.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[48px] items-center rounded-full bg-hutan px-6 text-[14px] font-bold text-white transition-colors hover:bg-rimba"
                >
                  Daftar Akun
                </Link>
                <Link
                  href="/mitra"
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-garis bg-[#f4f6fa] px-6 text-[14px] font-bold text-tinta transition-colors hover:bg-[#e9edf2]"
                >
                  <span>Kemitraan Wilayah</span>
                  <ArrowUpRight weight="bold" size={15} />
                </Link>
              </div>
            </div>

            <div className="relative aspect-[4/3] w-full">
              <Image
                src={gedungEcova}
                alt="Gedung operasional PT Ecova Lingkungan Nusantara"
                fill
                unoptimized
                sizes="(min-width: 1024px) 580px, 100vw"
                className="object-contain drop-shadow-[0_24px_40px_rgba(15,92,66,0.16)]"
              />
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#f4f6fa] px-5 py-20 sm:px-8 lg:py-24">
          <img src="/gambar/hero-komunitas.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <h2 className="text-[clamp(28px,3.6vw,44px)]">Tiga prinsip kerja ECOVA</h2>
            <div className="mt-10 divide-y divide-garis border-y border-garis">
              {PRINSIP.map((p) => (
                <article key={p.no} className="grid gap-4 py-8 md:grid-cols-[100px_1fr_1.3fr] md:items-baseline md:gap-8">
                  <span className="angka text-[16px] text-hutan">{p.no}</span>
                  <h3 className="font-sans text-[22px] font-semibold tracking-tight text-tinta">{p.judul}</h3>
                  <p className="text-[16px] leading-relaxed text-abu">{p.isi}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="keamanan" className="scroll-mt-20 bg-hutan px-5 py-20 text-white sm:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_1.25fr] lg:items-center">
            <div>
              <h2 className="text-[clamp(30px,4vw,46px)]">Dirancang aman dari lapisan basis data</h2>
              <p className="mt-4 max-w-[44ch] text-[17px] text-white/80">
                Kepercayaan warga dan pengelola wilayah bertumpu pada keaslian catatan. Karena itu pengamanan kami terpasang langsung di mesin basis data, bukan sekadar di tampilan.
              </p>
            </div>
            <ul className="divide-y divide-white/15 border-y border-white/15">
              {KEAMANAN.map((item, idx) => (
                <li key={item} className="grid grid-cols-[44px_1fr] items-baseline gap-4 py-5 text-[15px] leading-relaxed text-white/90">
                  <span className="angka leading-relaxed text-pucuk">0{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-12 rounded-[24px] border border-garis bg-[#f4f6fa] p-8 sm:p-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={pusatOperasional3d}
                  alt="Maket 3D isometrik gedung pusat operasional ECOVA di Tulangan, Sidoarjo"
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="scale-[1.22] object-contain drop-shadow-[0_28px_48px_rgba(15,92,66,0.18)]"
                />
              </div>

              <div>
                <p className="text-[12px] font-bold tracking-wider text-hutan uppercase">Pusat Operasional</p>
                <h2 className="mt-2.5 text-[clamp(28px,3.6vw,42px)]">
                  Kendali operasional dari Sidoarjo <span className="text-abu/45">untuk seluruh Indonesia.</span>
                </h2>
                <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-abu">
                  Dari kantor operasional kami di Kecamatan Tulangan, Sidoarjo, tim ECOVA mengoordinasikan aktivasi wilayah baru, pendampingan mitra lapangan, serta pemantauan layanan harian secara terpadu.
                </p>

                <div className="mt-8 grid gap-4">
                  <div className="rounded-[20px] border border-garis border-t-white bg-gradient-to-b from-white to-[#f7faf8] p-5 shadow-[0_16px_32px_-12px_rgba(15,92,66,0.18),0_5px_0_0_#dbe5df] transition-transform duration-200 hover:-translate-y-0.5">
                    <p className="text-[11px] font-bold tracking-wider text-hutan uppercase">Alamat Operasional</p>
                    <p className="mt-1.5 font-sans text-[19px] font-semibold text-tinta">Tulangan, Sidoarjo</p>
                    <p className="mt-0.5 text-[14px] text-abu">Kecamatan Tulangan, Kabupaten Sidoarjo, Jawa Timur</p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[20px] border border-garis border-t-white bg-gradient-to-b from-white to-[#f7faf8] p-5 shadow-[0_16px_32px_-12px_rgba(15,92,66,0.16),0_5px_0_0_#dbe5df] transition-transform duration-200 hover:-translate-y-0.5">
                      <p className="text-[11px] font-bold tracking-wider text-abu uppercase">Jam Layanan</p>
                      <p className="mt-1.5 text-[15px] font-semibold text-tinta">Senin – Jumat</p>
                      <p className="mt-0.5 text-[13px] text-abu">08.30 – 17.00 WIB</p>
                    </div>
                    <div className="rounded-[20px] border border-garis border-t-white bg-gradient-to-b from-white to-[#f7faf8] p-5 shadow-[0_16px_32px_-12px_rgba(15,92,66,0.16),0_5px_0_0_#dbe5df] transition-transform duration-200 hover:-translate-y-0.5">
                      <p className="text-[11px] font-bold tracking-wider text-abu uppercase">Korespondensi</p>
                      <p className="mt-1.5 text-[15px] font-semibold text-hutan">halo@ecova.id</p>
                      <p className="mt-0.5 text-[13px] text-abu">Respon 1×24 jam kerja</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <Link
                    href="/mitra"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-hutan px-6 text-[14px] font-bold text-white transition-colors hover:bg-rimba"
                  >
                    <span>Jadwalkan Pertemuan</span>
                    <ArrowUpRight weight="bold" size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <KakiPerusahaan />
    </>
  );
}
