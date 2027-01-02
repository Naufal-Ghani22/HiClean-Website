import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiSitus } from '@/komponen/muka/KakiSitus';

export const metadata: Metadata = { title: 'Kredit foto', description: 'Pemotret, pembuat tekstur, dan lisensi bahan visual yang dipakai ECOVA.' };

const KREDIT: [string, [string, string, string, string][]][] = [
  ['Foto', [
    ['Perumahan saat matahari rendah, halaman pembuka, warnanya dihangatkan', 'Arief Komarudin', 'Lisensi Unsplash', 'https://unsplash.com/photos/an-aerial-view-of-a-village-with-a-sunset-in-the-background-qQDxCs73TIE'],
    ['Perumahan di tepi sawah, bagian penutup, warnanya dihangatkan', 'Arief Komarudin', 'Lisensi Unsplash', 'https://unsplash.com/photos/an-aerial-view-of-a-village-at-sunset-j7xWCyH2wYQ'],
    ['Kampung beratap genteng dari udara', 'Mujib', 'Lisensi Unsplash', 'https://unsplash.com/photos/an-aerial-view-of-a-village-with-red-roofs-6MCcHDmGra4'],
    ['Deretan rumah di perumahan', 'Alhidayah Kadar Regency', 'Lisensi Unsplash', 'https://unsplash.com/photos/a-row-of-small-houses-sitting-next-to-each-other-ZHQVbH0FEM0'],
    ['Pickup pengangkut barang daur ulang di Kebumen, dipotong', 'SATELIT BM', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Sampah_Daur_Ulang_Di_Depo_Sampah_DLHKP_Kab.Kebumen_Jateng_Indonesia_Yg_Sedang_Di_Angkut.jpg'],
    ['Lapak barang bekas', 'DARMAS BS 9', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Sampah_Daur_Ulang.jpg'],
    ['Gudang kertas daur ulang di Weinfelden', 'Kilian J. Kessler / Model AG', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Model_AG_Altpapierlager_Weinfelden.jpg'],
  ]],
  ['Tekstur maket dan cahaya mockup', [
    ['Genteng, plester', 'Amal Kumar, Poly Haven', 'CC0', 'https://polyhaven.com/a/clay_roof_tiles_02'],
    ['Aspal', 'Rob Tuytel, Poly Haven', 'CC0', 'https://polyhaven.com/a/asphalt_02'],
    ['Rumput, paving, beton', 'Charlotte Baglioni, Poly Haven', 'CC0', 'https://polyhaven.com/a/leafy_grass'],
    ['Cahaya studio', 'Sergej Majboroda, Poly Haven', 'CC0', 'https://polyhaven.com/a/studio_small_09'],
  ]],
];

export default function Kredit() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white px-5 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-[860px]">
          <h1 className="text-[clamp(38px,5.4vw,64px)]">Kredit foto</h1>
          <p className="mt-4 max-w-[58ch] text-[18px] text-abu">Semua foto di situs ini hasil jepretan orang, tidak ada yang dibuat AI. Orang yang terlihat di foto tidak terkait dengan ECOVA. Maket, HP, dan laptopnya kami modelkan sendiri. Foto berlisensi CC BY-SA 4.0 yang kami potong atau kecilkan tetap memakai lisensi yang sama.</p>
          {KREDIT.map(([judul, isi]) => (
            <section key={judul} className="mt-12">
              <h2 className="text-[25px]">{judul}</h2>
              <ul className="mt-3 border-t border-garis">
                {isi.map(([nama, oleh, lisensi, ke]) => <li key={nama} className="grid gap-x-6 gap-y-0.5 border-b border-garis py-4 sm:grid-cols-[1.5fr_1fr_130px]"><a href={ke} className="font-bold text-hutan underline decoration-hutan/35 underline-offset-4 hover:decoration-hutan">{nama}</a><span className="text-abu">{oleh}</span><span className="text-abu">{lisensi}</span></li>)}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <KakiSitus ajakan={false} />
    </>
  );
}
