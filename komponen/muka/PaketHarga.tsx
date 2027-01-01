import { Check } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

const PAKET = [
  {
    nama: 'Warga & Rumah',
    harga: 'Rp0',
    satuan: 'Gratis untuk penghuni',
    isi: 'Akses dasar bagi warga untuk memantau jadwal dan menerima nota digital.',
    fitur: ['Lihat jadwal jemput mingguan', 'Tandai barang dari rumah', 'Simpan nota tunai pribadi'],
    cta: 'Daftar Warga',
    href: '/daftar',
    unggul: false,
  },
  {
    nama: 'Komunitas & Wilayah',
    harga: 'Rp149rb',
    satuan: 'per wilayah / bulan · Uji coba 14 hari',
    isi: 'Untuk pengelola wilayah hunian dan mitra pengumpul aktif.',
    fitur: ['Peta rute & penunjukan pengganti', 'Poster QR wilayah siap cetak', 'Pencatatan non-HP & unduh tabel'],
    cta: 'Mulai Uji Coba',
    href: '/daftar/rt',
    unggul: false,
  },
  {
    nama: 'Kawasan & Properti',
    harga: 'Rp690rb',
    satuan: 'per kawasan / bulan · Hingga 10 klaster',
    isi: 'Untuk developer perumahan, apartemen, atau pengelola kawasan komersial.',
    fitur: ['Dashboard pantau lintas klaster', 'Pemantauan ketepatan jadwal', 'Rekap berat bulanan siap lapor'],
    cta: 'Pilih Paket Kawasan',
    href: '/mitra?segmen=kawasan',
    unggul: true,
  },
  {
    nama: 'Pemda & Industri',
    harga: 'Kustom',
    satuan: 'Kontrak tahunan · Skala kota',
    isi: 'Untuk dinas lingkungan hidup dan industri daur ulang mitra pasokan.',
    fitur: ['Integrasi data lintas kelurahan', 'Proyeksi volume material terpilah', 'Pendampingan tim lapangan penuh'],
    cta: 'Hubungi Tim ECOVA',
    href: '/mitra?segmen=pemda',
    unggul: false,
  },
] as const;

/** Bagian 4 paket harga startup yang realistis dan berkelanjutan. */
export function PaketHarga() {
  return (
    <section id="paket" aria-labelledby="judul-paket" className="relative scroll-mt-20 overflow-hidden bg-white px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/kantor-ecova.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.05] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 id="judul-paket" className="text-[clamp(32px,4.4vw,52px)]">
            Skema langganan <span className="text-abu/45">yang berkelanjutan.</span>
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-abu">
            Warga tetap gratis agar partisipasi tinggi. Fitur operasional inti untuk pengelola wilayah, kawasan, dan instansi tersedia dalam paket berlangganan.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAKET.map((p) => (
            <article
              key={p.nama}
              className={`flex flex-col justify-between rounded-[22px] border p-6 transition-shadow ${
                p.unggul
                  ? 'border-hutan bg-hutan text-white shadow-[0_24px_60px_-24px_rgba(15,92,66,0.4)]'
                  : 'border-garis bg-white text-tinta hover:shadow-[0_18px_44px_-24px_rgba(15,92,66,0.14)]'
              }`}
            >
              <div>
                <p className={`text-[13px] font-bold uppercase ${p.unggul ? 'text-pucuk' : 'text-hutan'}`}>{p.nama}</p>
                <p className="angka mt-4 text-[34px] leading-none">{p.harga}</p>
                <p className={`mt-1.5 text-[13px] ${p.unggul ? 'text-white/75' : 'text-abu'}`}>{p.satuan}</p>
                <p className={`mt-4 text-[14px] leading-relaxed ${p.unggul ? 'text-white/85' : 'text-abu'}`}>{p.isi}</p>

                <ul className={`mt-6 grid gap-2.5 border-t pt-5 text-[14px] ${p.unggul ? 'border-white/15' : 'border-garis'}`}>
                  {p.fitur.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check weight="bold" size={16} className={`mt-0.5 shrink-0 ${p.unggul ? 'text-pucuk' : 'text-daun'}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={p.href}
                className={`mt-7 inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-[14px] font-bold transition-colors ${
                  p.unggul
                    ? 'bg-white text-hutan hover:bg-pucuk hover:text-tinta'
                    : 'bg-hutan text-white hover:bg-rimba'
                }`}
              >
                {p.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
