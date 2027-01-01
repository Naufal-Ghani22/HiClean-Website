import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import pusatKendali from '@/public/gambar/pusat-kendali.jpg';

export const metadata: Metadata = {
  title: 'Keunggulan',
  description: 'Alasan mengapa ECOVA lebih tepercaya, adil, dan mudah diaudit dibanding penjemputan barang bekas konvensional.',
};

const PILAR = [
  {
    no: '01',
    judul: 'Minggu yang terlewat tidak hilang begitu saja',
    isi: 'Kalau sampai hari jemput berakhir petugas belum datang, sistem mencatatnya sebagai tidak hadir. Semua warga dan pengelola bisa melihat pola kedatangannya dengan jujur.',
  },
  {
    no: '02',
    judul: 'Jam kedatangan tidak bisa dimundurkan',
    isi: 'Waktu tiba dicatat langsung oleh sistem saat petugas mulai keliling. Tidak ada lagi laporan palsu soal jam datang yang sering memicu keluhan warga.',
  },
  {
    no: '03',
    judul: 'Privasi nota tiap rumah terjaga ketat',
    isi: 'Warga hanya bisa melihat nota miliknya sendiri. Tetangga hanya melihat jumlah rumah yang ikut menandai, bukan berapa berat barang atau uang yang diterima rumah lain.',
  },
  {
    no: '04',
    judul: 'Nota terkunci otomatis dan ada jalur komplain',
    isi: 'Setelah kunjungan selesai, angka di nota tidak bisa diubah sepihak. Jika berat terasa kurang pas, warga bisa melapor langsung dari nota untuk dicocokkan oleh pengelola.',
  },
];

const JAMINAN = [
  { label: 'Tanpa tebak harga', nilai: 'Daftar harga per kilogram selalu terbuka di akun warga sebelum barang dikeluarkan.' },
  { label: 'Pengganti cepat', nilai: 'Jika petugas berhalangan, pengelola bisa menunjuk pengganti agar jadwal tetap jalan.' },
  { label: 'Siap laporan wilayah', nilai: 'Seluruh riwayat penjemputan dan berat material bisa diunduh dalam bentuk tabel Excel kapan saja.' },
];

export default function HalamanKeunggulan() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white">
        {/* Hero gelap penuh warna hijau hutan (berbeda dari halaman lain) */}
        <section className="relative overflow-hidden bg-hutan px-5 pt-20 pb-20 text-white sm:px-8 lg:pt-24 lg:pb-24">
          <img src="/gambar/kantor-ecova.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.12] [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_85%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <div className="max-w-[780px]">
              <h1 className="text-[clamp(38px,5vw,62px)] leading-[1.03]">
                Bukan sekadar jemput barang, tapi sistem yang bisa dipercaya.
              </h1>
              <p className="mt-5 max-w-[54ch] text-[18px] leading-relaxed text-white/85">
                Banyak program daur ulang berhenti di tengah jalan karena tidak ada catatan yang rapi dan tidak ada kepastian jadwal. ECOVA menjaga kepercayaan itu lewat aturan sistem yang adil bagi semua pihak.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[46px] items-center rounded-full bg-white px-6 text-[14px] font-bold text-hutan transition-colors hover:bg-pucuk hover:text-tinta"
                >
                  Daftar Akun
                </Link>
                <Link
                  href="/paket"
                  className="inline-flex min-h-[46px] items-center rounded-full border border-white/25 px-6 text-[14px] font-bold text-white transition-colors hover:bg-white/10"
                >
                  Lihat Skema Layanan
                </Link>
              </div>
            </div>

            <div className="relative mt-12 aspect-[16/9] w-full overflow-hidden rounded-[24px] lg:aspect-[21/9]">
              <Image
                src={pusatKendali}
                alt="Ruang operasional modern berarsitektur kayu dan beton dengan pencahayaan alami"
                fill
                sizes="(min-width: 1024px) 1200px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#f4f6fa] px-5 py-20 sm:px-8 lg:py-24">
          <img src="/gambar/pusat-kendali.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
              <h2 className="text-[clamp(30px,3.8vw,46px)]">
                <span className="text-abu/45">Kenapa banyak wilayah</span> memilih ECOVA.
              </h2>
              <p className="text-[16px] leading-relaxed text-abu">
                Setiap fitur dibuat untuk menjawab masalah nyata yang paling sering terjadi di lapangan.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {PILAR.map((p) => (
                <article key={p.no} className="flex flex-col justify-between rounded-[20px] border border-garis bg-white p-7 sm:p-8">
                  <div>
                    <span className="angka text-[14px] text-hutan">{p.no}</span>
                    <h3 className="mt-3 font-sans text-[22px] font-semibold tracking-tight text-tinta">{p.judul}</h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-abu">{p.isi}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <h2 className="text-[clamp(28px,3.6vw,42px)]">
                <span className="text-abu/45">Aturan jelas</span> dari hari pertama.
              </h2>
              <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-abu">
                Baik untuk satu RT kecil maupun kawasan perumahan besar, sistem bekerja dengan standar transparansi yang sama.
              </p>
            </div>
            <dl className="divide-y divide-garis border-y border-garis">
              {JAMINAN.map((j) => (
                <div key={j.label} className="grid gap-1 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="text-[15px] font-bold text-hutan">{j.label}</dt>
                  <dd className="text-[15px] leading-relaxed text-abu">{j.nilai}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <KakiPerusahaan />
    </>
  );
}
