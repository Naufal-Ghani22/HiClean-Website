import { ArrowUpRight, Check, Minus } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Paket & Harga',
  description: 'Skema langganan ECOVA untuk pengelola wilayah, kawasan properti, dan pemerintah daerah.',
};

const TIER = [
  {
    segmen: 'Komunitas & Wilayah',
    judul: 'Operasional Wilayah',
    harga: 'Rp149.000',
    satuan: 'per wilayah / bulan · Uji coba 14 hari',
    keterangan: 'Untuk pengelola wilayah hunian dan mitra pengumpul yang membutuhkan jadwal teratur serta pembukuan transparan.',
    fitur: [
      'Akses gratis tanpa batas untuk seluruh penghuni',
      'Jadwal jemput mingguan & penunjukan pengganti instan',
      'Peta rute rumah siap jemput & pencatatan non-HP',
      'Poster QR pendaftaran wilayah siap cetak & unduh tabel Excel',
      'Nota digital terkunci & mekanisme verifikasi selisih',
    ],
    cta: 'Mulai Uji Coba 14 Hari',
    href: '/daftar/rt',
    utama: false,
  },
  {
    segmen: 'Properti & Kawasan',
    judul: 'Pengelola Kawasan',
    harga: 'Rp690.000',
    satuan: 'per kawasan / bulan · Hingga 10 klaster',
    keterangan: 'Untuk developer perumahan, apartemen, dan pengelola kawasan komersial yang membutuhkan kontrol SLA petugas.',
    fitur: [
      'Semua kapabilitas paket Wilayah & Mitra',
      'Dashboard pemantauan terpusat lintas klaster',
      'Pelacakan kepatuhan jam tiba petugas (timestamp server)',
      'Rekap tonase material bulanan untuk pelaporan ESG',
      'Dukungan onboarding & pelatihan tim pengelola kawasan',
    ],
    cta: 'Pilih Paket Kawasan',
    href: '/mitra?segmen=kawasan',
    utama: true,
  },
  {
    segmen: 'Sektor Publik & Offtaker',
    judul: 'Pemda & Industri',
    harga: 'Kustom',
    satuan: 'Kontrak tahunan · Skala kota / industri',
    keterangan: 'Dirancang untuk Dinas Lingkungan Hidup (DLH), kelurahan/kecamatan, dan pabrik daur ulang mitra pasokan.',
    fitur: [
      'Agregasi data pengurangan sampah lintas wilayah',
      'Proyeksi pasokan material terpilah mingguan',
      'Integrasi operasional dengan bank sampah induk',
      'Pendampingan implementasi penuh di zona percontohan',
      'Laporan khusus instansi & dukungan teknis prioritas',
    ],
    cta: 'Hubungi Tim ECOVA',
    href: '/mitra?segmen=pemda',
    utama: false,
  },
] as const;

const PERBANDINGAN = [
  { fitur: 'Akun warga untuk melihat jadwal & nota pribadi', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Jadwal jemput mingguan & penunjukan pengganti', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Pencatatan unit rumah tanpa smartphone', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Poster QR pendaftaran wilayah siap cetak', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Ekspor riwayat kunjungan & transaksi ke tabel Excel', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Panel pemantauan multi-klaster (hingga 10 zona)', wilayah: false, kawasan: true, pemda: true },
  { fitur: 'Pemantauan ketepatan waktu kedatangan petugas', wilayah: false, kawasan: true, pemda: true },
  { fitur: 'Rekap berat material untuk laporan lingkungan berkala', wilayah: false, kawasan: true, pemda: true },
  { fitur: 'Integrasi data lintas kelurahan / DLH', wilayah: false, kawasan: false, pemda: true },
  { fitur: 'Pendampingan implementasi lapangan penuh', wilayah: false, kawasan: false, pemda: true },
];

const JAMINAN_PAKET = [
  {
    judul: 'Adopsi warga tetap tanpa hambatan',
    isi: 'Penghuni rumah tangga tidak dikenakan biaya akun agar tingkat partisipasi pemilahan di wilayah Anda tetap tinggi sejak minggu pertama.',
  },
  {
    judul: 'Uji coba 14 hari tanpa risiko',
    isi: 'Pengelola wilayah dan kawasan dapat menguji seluruh fitur operasional di lapangan selama 14 hari sebelum memutuskan berlangganan.',
  },
  {
    judul: 'Data selalu menjadi milik pengelola',
    isi: 'Seluruh riwayat kunjungan dan berat material bisa diunduh kapan saja dalam bentuk tabel Excel tanpa terkunci di dalam sistem.',
  },
];

export default function HalamanPaket() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white">
        <section className="relative overflow-hidden px-5 pt-20 pb-16 sm:px-8 lg:pt-24 lg:pb-20">
          <img src="/gambar/lingkungan.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <div className="grid gap-6 border-b border-garis pb-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
              <h1 className="text-[clamp(36px,5vw,60px)] leading-[1.03]">
                Skema langganan <span className="text-abu/45">untuk setiap skala.</span>
              </h1>
              <p className="max-w-[48ch] text-[17px] leading-relaxed text-abu">
                Penghuni rumah tangga mengakses ECOVA tanpa biaya. Fitur pengaturan jadwal, pemantauan petugas, dan pelaporan tersedia melalui paket berlangganan yang transparan.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {TIER.map((t) => (
                <article
                  key={t.judul}
                  className={`flex flex-col justify-between rounded-[22px] border p-7 sm:p-8 ${
                    t.utama
                      ? 'border-hutan bg-hutan text-white shadow-[0_24px_60px_-24px_rgba(15,92,66,0.35)]'
                      : 'border-garis bg-[#f4f6fa] text-tinta'
                  }`}
                >
                  <div>
                    <p className={`text-[12px] font-bold tracking-wider uppercase ${t.utama ? 'text-pucuk' : 'text-hutan'}`}>
                      {t.segmen}
                    </p>
                    <h2 className="mt-2 font-sans text-[26px] font-semibold tracking-tight">{t.judul}</h2>
                    <p className="angka mt-5 text-[38px] leading-none">{t.harga}</p>
                    <p className={`mt-1.5 text-[13px] ${t.utama ? 'text-white/75' : 'text-abu'}`}>{t.satuan}</p>
                    <p className={`mt-4 text-[14px] leading-relaxed ${t.utama ? 'text-white/85' : 'text-abu'}`}>
                      {t.keterangan}
                    </p>

                    <ul className={`mt-6 grid gap-3 border-t pt-6 text-[14px] ${t.utama ? 'border-white/15' : 'border-garis'}`}>
                      {t.fitur.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <Check weight="bold" size={16} className={`mt-0.5 shrink-0 ${t.utama ? 'text-pucuk' : 'text-daun'}`} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={t.href}
                    className={`mt-8 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold transition-colors ${
                      t.utama ? 'bg-white text-hutan hover:bg-pucuk hover:text-tinta' : 'bg-hutan text-white hover:bg-rimba'
                    }`}
                  >
                    <span>{t.cta}</span>
                    <ArrowUpRight weight="bold" size={15} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="judul-banding" className="relative overflow-hidden bg-[#f4f6fa] px-5 py-20 sm:px-8 lg:py-24">
          <img src="/gambar/rumah-warga.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <h2 id="judul-banding" className="font-sans text-[clamp(24px,3vw,34px)] font-semibold tracking-tight text-tinta">
              Rincian kapabilitas per paket
            </h2>

            <div className="mt-8 overflow-x-auto rounded-[20px] border border-garis bg-white">
              <table className="w-full min-w-[640px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-garis text-[13px] font-bold text-abu uppercase">
                    <th className="px-6 py-4">Kapabilitas</th>
                    <th className="px-6 py-4">Wilayah &amp; Mitra (Rp149rb)</th>
                    <th className="px-6 py-4 text-hutan">Pengelola Kawasan (Rp690rb)</th>
                    <th className="px-6 py-4">Pemda &amp; Industri</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-garis">
                  {PERBANDINGAN.map((row) => (
                    <tr key={row.fitur} className="hover:bg-[#fafcfb]">
                      <td className="px-6 py-4 font-medium text-tinta">{row.fitur}</td>
                      {[row.wilayah, row.kawasan, row.pemda].map((ada, idx) => (
                        <td key={idx} className="px-6 py-4">
                          {ada ? (
                            <Check weight="bold" size={18} className="text-daun" aria-label="Tersedia" />
                          ) : (
                            <Minus weight="bold" size={16} className="text-abu/40" aria-label="Tidak termasuk" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
              <h2 className="text-[clamp(28px,3.6vw,42px)]">
                <span className="text-abu/45">Komitmen kami</span> dalam setiap kerja sama.
              </h2>
              <p className="text-[16px] leading-relaxed text-abu">
                Model bisnis yang sehat bagi operasional ECOVA, sekaligus menjaga adopsi di tingkat warga tetap mudah.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {JAMINAN_PAKET.map((j) => (
                <article key={j.judul} className="rounded-[20px] border border-garis bg-[#f4f6fa] p-7">
                  <h3 className="font-sans text-[19px] font-semibold text-tinta">{j.judul}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-abu">{j.isi}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <KakiPerusahaan />
    </>
  );
}
