import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import kantorEcova from '@/public/gambar/kantor-ecova.jpg';

export const metadata: Metadata = {
  title: 'Cara Kerja',
  description: 'Penjabaran lengkap alur kerja ECOVA dari persiapan jadwal, penjemputan, penimbangan, hingga pelaporan.',
};

const ALUR_PERAN = [
  {
    peran: 'Penghuni & Rumah Tangga',
    ringkas: 'Cukup pilah di rumah dan keluarkan di hari yang sama setiap minggu.',
    langkah: [
      'Lihat hari jemput tetap wilayah Anda dan daftar harga material yang berlaku.',
      'Tandai jenis barang yang siap diambil, atau pilih kosong jika minggu itu belum ada.',
      'Terima bayaran tunai langsung di depan rumah beserta nota digital yang tersimpan rapi.',
    ],
  },
  {
    peran: 'Mitra Pengumpul Lapangan',
    ringkas: 'Berangkat dengan rute pasti tanpa membuang waktu dan bensin di gang kosong.',
    langkah: [
      'Cek daftar rumah yang sudah menandai barang sebelum memulai rute penjemputan.',
      'Tekan tombol tiba saat memasuki wilayah agar jam kedatangan tercatat resmi oleh sistem.',
      'Input berat timbangan di tempat; total rupiah terhitung otomatis dan warga tanpa HP tetap tercatat.',
    ],
  },
  {
    peran: 'Pengelola Wilayah & Kawasan',
    ringkas: 'Kontrol penuh atas jadwal, petugas pengganti, dan laporan bulanan.',
    langkah: [
      'Atur hari jemput tetap tiap wilayah dan cetak poster berkode QR untuk dipasang di titik akses.',
      'Tunjuk petugas pengganti dalam sekali klik apabila petugas utama berhalangan hadir.',
      'Tinjau laporan selisih dari warga dan unduh seluruh rekap berat material dalam bentuk tabel Excel.',
    ],
  },
];

const FASE = [
  {
    no: '01',
    waktu: 'Sebelum hari jemput',
    judul: 'Sinyal kesiapan dari tiap rumah',
    isi: 'Selama ini pengumpul keliling tanpa tahu rumah mana yang punya barang. Di ECOVA, warga cukup menandai dari rumah sehingga rute pengumpul langsung terarah dan efisien.',
  },
  {
    no: '02',
    waktu: 'Saat petugas tiba',
    judul: 'Jam kedatangan tercatat otomatis',
    isi: 'Ketika petugas tiba di wilayah dan menekan tombol mulai, sistem mencatat waktunya secara langsung. Warga dan pengelola bisa memantau apakah jadwal minggu itu berjalan tepat waktu.',
  },
  {
    no: '03',
    waktu: 'Proses penimbangan',
    judul: 'Harga terbuka dan bayar tunai di tempat',
    isi: 'Warga sudah melihat harga per kilogram sebelum barang keluar. Petugas menimbang, mengetik beratnya, membayar tunai di depan rumah, dan nota langsung masuk ke akun warga.',
  },
  {
    no: '04',
    waktu: 'Setelah kunjungan selesai',
    judul: 'Catatan terkunci dan siap dilaporkan',
    isi: 'Begitu sesi wilayah ditutup, seluruh nota terkunci agar tidak berubah sepihak. Pengelola RT, kawasan, maupun dinas daerah dapat mengunduh rekapnya kapan saja.',
  },
];

export default function HalamanCaraKerja() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white">
        {/* Hero terpusat dengan foto panorama lebar (berbeda dari halaman lain) */}
        <section className="relative overflow-hidden px-5 pt-20 pb-16 sm:px-8 lg:pt-24 lg:pb-20">
          <img src="/gambar/hero-komunitas.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <div className="mx-auto max-w-[960px] text-center">
              <h1 className="text-[clamp(34px,4.6vw,56px)] leading-[1.06] [text-wrap:normal]">
                Sistem operasional terpadu
                <br />
                <span className="text-abu/45">untuk seluruh rantai daur ulang.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-[54ch] text-[18px] leading-relaxed text-abu">
                Daur ulang rumah tangga sering gagal bukan karena tidak ada barangnya, melainkan karena tidak ada jadwal yang pasti. ECOVA merapikan seluruh prosesnya dari depan rumah hingga laporan wilayah.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-hutan px-6 text-[14px] font-bold text-white transition-colors hover:bg-rimba"
                >
                  <span>Daftar Akun</span>
                  <ArrowUpRight weight="bold" size={15} />
                </Link>
                <Link
                  href="/mitra"
                  className="inline-flex min-h-[48px] items-center rounded-full border border-garis bg-[#f4f6fa] px-6 text-[14px] font-bold text-tinta transition-colors hover:bg-[#e9edf2]"
                >
                  Kemitraan Wilayah
                </Link>
              </div>
            </div>

            <div className="relative mt-12 aspect-[3/2] w-full overflow-hidden rounded-[24px] bg-[#e7ece9] shadow-[0_28px_70px_-24px_rgba(15,92,66,0.18)]">
              <Image
                src={kantorEcova}
                alt="Ruang operasional PT Ecova Lingkungan Nusantara"
                fill
                unoptimized
                sizes="(min-width: 1024px) 1200px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#f4f6fa] px-5 py-20 sm:px-8 lg:py-24">
          <img src="/gambar/lingkungan.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto max-w-[1200px]">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
              <h2 className="text-[clamp(30px,3.8vw,46px)]">
                <span className="text-abu/45">Satu catatan yang sama</span> untuk tiga pihak.
              </h2>
              <p className="text-[16px] leading-relaxed text-abu">
                Setiap langkah dirancang agar tidak ada pihak yang menebak-nebak: warga tahu kapan dijemput, pengumpul tahu ke mana harus datang, dan pengelola punya bukti nyatanya.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {ALUR_PERAN.map((item) => (
                <article key={item.peran} className="flex flex-col justify-between rounded-[20px] border border-garis bg-white p-7">
                  <div>
                    <h3 className="font-sans text-[21px] font-semibold text-tinta">{item.peran}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-abu">{item.ringkas}</p>
                    <ol className="mt-5 grid gap-3.5 border-t border-garis pt-5 text-[14px] leading-relaxed text-tinta/85">
                      {item.langkah.map((l, idx) => (
                        <li key={l} className="grid grid-cols-[26px_1fr] items-baseline gap-2">
                          <span className="angka text-[13px] leading-relaxed text-hutan">0{idx + 1}</span>
                          <span>{l}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="text-[clamp(30px,3.8vw,46px)]">Empat fase siklus mingguan</h2>
            <p className="mt-3 max-w-[54ch] text-[17px] text-abu">
              Dari hari persiapan hingga rekap akhir minggu, semuanya berjalan dalam urutan yang konsisten.
            </p>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {FASE.map((f) => (
                <article key={f.no} className="rounded-[20px] border border-garis bg-[#f4f6fa] p-7 sm:p-8">
                  <div className="flex items-center justify-between text-[13px] font-bold text-hutan">
                    <span className="uppercase">{f.waktu}</span>
                    <span className="angka text-abu/60">{f.no}</span>
                  </div>
                  <h3 className="mt-3 font-sans text-[22px] font-semibold text-tinta">{f.judul}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-abu">{f.isi}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#f4f6fa] px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <h2 className="text-[clamp(30px,3.8vw,44px)]">
              <span className="text-abu/45">Warga tanpa HP</span> tetap terlayani penuh.
            </h2>
            <p className="text-[17px] leading-relaxed text-abu">
              Banyak sistem digital gagal di lapangan karena mewajibkan semua warga memakai aplikasi. Di ECOVA, petugas tetap mencatat nomor rumah saat menimbang. Jika suatu hari penghuni atau keluarganya membuat akun, seluruh nota lamanya otomatis muncul.
            </p>
          </div>
        </section>
      </main>
      <KakiPerusahaan />
    </>
  );
}
