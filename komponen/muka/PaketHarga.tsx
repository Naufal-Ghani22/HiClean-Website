import { Check } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

const PAKET = [
  {
    nama: 'Warga & Rumah',
    harga: 'Rp0',
    satuan: 'Gratis selamanya untuk penghuni',
    isi: 'Akses penuh bagi warga untuk memantau jadwal, memilih opsi tunai atau saldo, dan menyimpan nota.',
    fitur: ['Lihat jadwal jemput & posisi petugas', 'Tandai barang dari rumah', 'Simpan nota tunai & jejak dampak'],
    cta: 'Daftar Warga',
    href: '/daftar',
    unggul: false,
  },
  {
    nama: 'Komunitas & Wilayah',
    harga: 'Rp0',
    satuan: 'Gratis untuk RT/RW · Didukung mitra offtaker',
    isi: 'Pengurus RT/RW memakai platform tanpa beban kas. Keberlanjutan ditopang oleh kemitraan penyaluran material.',
    fitur: ['Rute cerdas & penunjukan pengganti', 'Poster QR wilayah & pencatatan non-HP', 'Rekap tonase & laporan lingkungan'],
    cta: 'Daftarkan Wilayah',
    href: '/daftar/rt',
    unggul: false,
  },
  {
    nama: 'Kawasan & Properti',
    harga: 'Rp690rb',
    satuan: 'per kawasan / bulan · Hingga 10 klaster',
    isi: 'Untuk pengelola perumahan, apartemen, dan kawasan komersial yang mengejar efisiensi angkut TPA.',
    fitur: ['Dashboard pantau lintas klaster', 'Kalkulasi emisi dicegah & hemat TPA', 'Verifikasi kedatangan & kepatuhan petugas'],
    cta: 'Pilih Paket Kawasan',
    href: '/mitra?segmen=kawasan',
    unggul: true,
  },
  {
    nama: 'Pemda & Industri',
    harga: 'Kustom',
    satuan: 'Kontrak tahunan · Skala kota & offtaker',
    isi: 'Untuk Dinas Lingkungan Hidup dan pabrik daur ulang yang membutuhkan pasokan material terpilah yang terprediksi.',
    fitur: ['Proyeksi pasokan material mingguan', 'Agregasi pengurangan emisi & beban TPA', 'Integrasi bank sampah & pendampingan penuh'],
    cta: 'Hubungi Tim ECOVA',
    href: '/mitra?segmen=pemda',
    unggul: false,
  },
] as const;

/** Bagian 4 paket harga startup dengan subsidi komunitas & monetisasi B2B/offtaker. */
export function PaketHarga() {
  return (
    <section id="paket" aria-labelledby="judul-paket" className="relative scroll-mt-20 overflow-hidden bg-white px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/kantor-ecova.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.05] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 id="judul-paket" className="text-[clamp(32px,4.4vw,52px)]">
            Skema bisnis <span className="text-abu/45">tanpa beban kas warga.</span>
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-abu">
            Warga dan pengurus RT/RW menggunakan ECOVA gratis agar adopsi cepat. Pendapatan berasal dari efisiensi kawasan properti, instansi, dan penyaluran pasokan ke industri daur ulang.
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
