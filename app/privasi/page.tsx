import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi dan perlindungan data pengguna PT Ecova Lingkungan Nusantara.',
};

const PASAL = [
  {
    judul: '1. Data yang Kami Kumpulkan',
    isi: 'Kami mengumpulkan data minimal yang diperlukan untuk mengoperasikan jadwal penjemputan: nama akun, nomor rumah dan gang, catatan penandaan barang, serta rincian nota penimbangan (jenis material, berat, dan nilai rupiah).',
  },
  {
    judul: '2. Pembatasan Akses Per Akun',
    isi: 'Setiap akun memiliki batasan akses yang ketat. Warga hanya dapat melihat nota dan riwayat rumahnya sendiri; tetangga hanya melihat jumlah rumah yang ikut menandai pada hari jemput.',
  },
  {
    judul: '3. Keamanan Kata Sandi & Sesi Masuk',
    isi: 'Kata sandi dan sesi masuk dilindungi dengan enkripsi acak serta pembatasan percobaan masuk yang gagal untuk mencegah penyalahgunaan akun.',
  },
  {
    judul: '4. Hak Pengguna & Kontak Privasi',
    isi: 'Anda dapat memperbarui informasi akun atau meminta penghapusan data pribadi dengan menghubungi tim privasi kami di halo@ecova.id.',
  },
];

export default function HalamanPrivasi() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[820px]">
          <p className="text-[13px] font-bold tracking-wider text-hutan uppercase">Legal &amp; Privasi</p>
          <h1 className="mt-2 text-[clamp(32px,4.5vw,52px)]">Kebijakan Privasi</h1>
          <p className="mt-3 text-[15px] text-abu">Pembaruan terakhir: 1 Januari 2027 — PT Ecova Lingkungan Nusantara</p>

          <div className="mt-10 grid gap-8 border-t border-garis pt-10">
            {PASAL.map((p) => (
              <section key={p.judul}>
                <h2 className="text-[22px]">{p.judul}</h2>
                <p className="mt-2.5 text-[16px] leading-relaxed text-abu">{p.isi}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <KakiPerusahaan denganCta={false} />
    </>
  );
}
