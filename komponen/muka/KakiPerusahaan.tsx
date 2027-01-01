import Link from 'next/link';
import { Logo } from '../dasar/Logo';

const KOLOM = [
  {
    judul: 'Produk',
    tautan: [
      { label: 'Simulasi tanpa daftar', href: '/coba' },
      { label: 'Paket & harga', href: '/paket' },
      { label: 'Daftar kode gang', href: '/daftar' },
      { label: 'Daftarkan wilayah', href: '/daftar/rt' },
    ],
  },
  {
    judul: 'Perusahaan',
    tautan: [
      { label: 'Tentang ECOVA', href: '/tentang' },
      { label: 'Kemitraan kawasan & pemda', href: '/mitra' },
      { label: 'Pertanyaan umum', href: '/#tanya' },
    ],
  },
  {
    judul: 'Legal',
    tautan: [
      { label: 'Kebijakan privasi', href: '/privasi' },
      { label: 'Syarat & ketentuan', href: '/ketentuan' },
      { label: 'Keamanan data', href: '/tentang#keamanan' },
    ],
  },
];

/** Footer korporat terang 4-kolom dengan garis 1px ala Gani.ai. */
export function KakiPerusahaan({ denganCta = true }: { denganCta?: boolean }) {
  return (
    <footer className="border-t border-garis bg-white px-5 pt-16 pb-10 text-tinta sm:px-8 lg:pt-20">
      <div className="mx-auto max-w-[1200px]">
        {denganCta && (
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-garis pb-14">
            <div>
              <h2 className="text-[clamp(28px,3.6vw,44px)]">
                <span className="text-abu/45">Pilih satu hari</span> untuk wilayahmu.
              </h2>
              <p className="mt-2 text-[16px] text-abu">
                Gratis untuk warga. Uji coba 14 hari untuk pengelola wilayah, kawasan, dan pemerintah daerah.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/daftar"
                className="inline-flex min-h-[48px] items-center rounded-full bg-hutan px-6 text-[14px] font-bold text-white transition-colors hover:bg-rimba"
              >
                Daftar Akun
              </Link>
              <Link
                href="/mitra"
                className="inline-flex min-h-[48px] items-center rounded-full border border-hutan/25 bg-[#eef8f2] px-6 text-[14px] font-bold text-hutan transition-colors hover:bg-[#dff2e7]"
              >
                Kemitraan Wilayah
              </Link>
            </div>
          </div>
        )}

        <div className={`grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] ${denganCta ? 'pt-14' : ''}`}>
          <div>
            <Logo className="h-11" />
            <p className="mt-4 max-w-[32ch] text-[14px] leading-relaxed text-abu">
              Infrastruktur penjemputan barang bekas terjadwal untuk rumah tangga, kawasan hunian, dan pemerintah daerah di Indonesia.
            </p>
            <p className="mt-4 text-[14px] text-abu">
              <a href="mailto:halo@ecova.id" className="font-semibold text-tinta underline decoration-garis underline-offset-4 hover:text-hutan">
                halo@ecova.id
              </a>
              <span className="mx-2 text-garis">·</span>
              Indonesia
            </p>
          </div>

          {KOLOM.map((k) => (
            <div key={k.judul}>
              <h3 className="font-sans text-[12px] font-bold tracking-wider text-abu uppercase">{k.judul}</h3>
              <ul className="mt-4 grid gap-2.5">
                {k.tautan.map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="text-[14px] text-tinta/80 transition-colors hover:text-hutan">
                      {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-garis pt-7 text-[13px] text-abu">
          <p>© 2027 PT Ecova Lingkungan Nusantara</p>
          <p>Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
