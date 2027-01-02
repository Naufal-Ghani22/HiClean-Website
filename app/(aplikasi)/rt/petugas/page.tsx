import { Truck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { KARTU, lencana } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { AturOrang, TambahPengepul } from '@/komponen/rt/Formulir';
import { angka } from '@/lib/angka';
import { kinerjaPetugas } from '@/lib/data/rt';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Petugas' };

/** Selisih rata-rata dari jam jadwal. Lima menit ke bawah masih disebut tepat waktu. */
const sebutTepat = (m: number | null) => (m === null ? 'Belum ada catatan' : Math.abs(m) <= 5 ? 'Tepat waktu' : m > 0 ? `${m} menit lewat` : `${-m} menit lebih awal`);

export default async function HalamanPetugas() {
  const p = await wajib('pengelola');
  const petugas = await kinerjaPetugas(p);
  return (
    <div>
      <KepalaHalaman judul={petugas.length ? `${petugas.length} pengepul` : 'Petugas'} keterangan={petugas.length ? 'Angka delapan minggu terakhir, diambil dari tombol tiba dan nota.' : undefined}><TambahPengepul /></KepalaHalaman>
      {petugas.length ? (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {petugas.map((x) => (
            <li key={x.id} className={`${KARTU} flex flex-col p-6 sm:p-7`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h2 className="text-[24px]">{x.nama}</h2><p className="mt-1 text-abu">{x.gang ?? 'Siap menggantikan'}</p></div>
                <span className="flex items-center gap-1">{!x.gang && <span className={lencana('netral')}>Cadangan</span>}<AturOrang id={x.id} nama={x.nama} /></span>
              </div>
              {x.tugas > 0 ? (
                <>
                  <p className="mt-6 mb-2 flex items-baseline justify-between gap-3"><span><b className="angka text-[30px]">{x.datang}</b> <span className="text-abu">dari {x.tugas} kunjungan didatangi</span></span><b>{Math.round((x.datang / x.tugas) * 100)}%</b></p>
                  <span className="batang h-2.5" style={{ '--isi': x.datang / x.tugas } as CSSProperties} />
                  <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
                    {[['Jam tiba', sebutTepat(x.menit)], ['Terangkut', `${angka(Math.round(x.kg))} kg`], ['Digantikan', x.digantikan ? `${x.digantikan} kali` : 'Belum pernah'], ['Rumah dilewati', x.lewat ? `${x.lewat} kali` : 'Tidak ada']].map(([n, v]) => <div key={n}><dt className="text-[15px] text-abu">{n}</dt><dd className="font-bold">{v}</dd></div>)}
                  </dl>
                </>
              ) : <p className="mt-6 text-abu">Belum pernah bertugas.{x.digantikan ? ` Digantikan ${x.digantikan} kali.` : ''}</p>}
            </li>
          ))}
        </ul>
      ) : <Kosong ikon={<Truck weight="fill" size={32} />} judul="Belum ada pengepul">Buatkan akunnya, lalu sampaikan nama akun dan sandinya langsung ke orangnya.</Kosong>}
    </div>
  );
}
