import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan',
  description: 'Syarat dan ketentuan penggunaan platform ECOVA.',
};

const PASAL = [
  {
    judul: '1. Ruang Lingkup Layanan',
    isi: 'ECOVA menyediakan platform koordinasi jadwal penjemputan barang bekas per gang, pencatatan timbangan, dan pelaporan riwayat untuk warga, pengepul mitra, serta pengelola RT/kawasan.',
  },
  {
    judul: '2. Ketentuan Harga & Pembayaran Tunai',
    isi: 'Harga per kilogram ditentukan secara terbuka oleh pengepul yang bertugas di gang terkait. Pembayaran kepada warga dilakukan secara tunai langsung pada saat penimbangan di depan rumah, disertai nota digital pada sistem.',
  },
  {
    judul: '3. Integritas Catatan & Penyelesaian Selisih',
    isi: 'Nota yang telah ditutup tidak dapat diubah secara sepihak. Apabila terdapat ketidaksesuaian berat atau nilai, warga dapat mengajukan laporan melalui menu nota untuk ditinjau oleh pengelola RT bersama pengepul.',
  },
  {
    judul: '4. Perubahan Layanan & Kontak',
    isi: 'PT Ecova Lingkungan Nusantara berhak memperbarui ketentuan ini sesuai perkembangan layanan. Pertanyaan terkait kerja sama atau ketentuan dapat dikirim ke halo@ecova.id.',
  },
];

export default function HalamanKetentuan() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[820px]">
          <p className="text-[13px] font-bold tracking-wider text-hutan uppercase">Legal &amp; Kepatuhan</p>
          <h1 className="mt-2 text-[clamp(32px,4.5vw,52px)]">Syarat &amp; Ketentuan</h1>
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
