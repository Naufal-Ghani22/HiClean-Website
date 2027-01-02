import type { Metadata } from 'next';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { AturOrang, TambahPengepul } from '@/komponen/rt/Formulir';
import { QrRumahModal } from '@/komponen/rt/QrRumahModal';
import { angka } from '@/lib/angka';
import { daftarGang, daftarPetugas, daftarWarga } from '@/lib/data/rt';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Warga dan pengepul' };

export default async function HalamanWarga() {
  const p = await wajib('pengelola');
  const [gang, petugas, warga] = [await daftarGang(p), await daftarPetugas(p), await daftarWarga(p)];
  return (
    <div>
      <KepalaHalaman judul={warga.length ? `${warga.length} rumah terdaftar` : 'Warga'} keterangan="Warga mendaftar sendiri dengan kode gangnya." />
      <section className="mb-11">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-[25px]">Pengepul</h2><TambahPengepul /></div>
        {petugas.length ? (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{petugas.map((x) => <li key={x.id} className={`${KARTU} flex items-center justify-between gap-3 p-5`}><span><b className="block text-[18px]">{x.nama}</b><span className="text-abu">{x.gang ? `${x.gang} gang tetap` : 'Cadangan'}</span></span><AturOrang id={x.id} nama={x.nama} /></li>)}</ul>
        ) : <p className={`${KARTU} p-6 text-abu`}>Belum ada pengepul. Buatkan akunnya, lalu sampaikan nama akun dan sandinya langsung.</p>}
      </section>
      {gang.map((g) => {
        const isi = warga.filter((w) => w.gang_id === g.id);
        return (
          <section key={g.id} className="mb-9">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h2 className="text-[17px]"><span className="plang text-[17px]">{g.nama}</span></h2>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-abu">{isi.length} dari {g.jumlah_rumah} rumah | Kode <b className="text-tinta select-all">{g.kode}</b></p>
                <QrRumahModal namaGang={g.nama} kodeGang={g.kode} jumlahRumah={g.jumlah_rumah} />
              </div>
            </div>
            {isi.length ? (
              <ul className={`${KARTU} grid grid-cols-1 px-5 md:grid-cols-2 md:gap-x-10`}>
                {isi.map((w) => <li key={w.id} className="flex items-center gap-3.5 border-b border-garis py-3.5 last:border-0 md:nth-last-2:odd:border-0"><span className="angka grid size-11 shrink-0 place-items-center rounded-[13px] bg-latar pt-1 text-[19px]">{w.no_rumah}</span><span className="min-w-0 flex-1"><b className="block truncate">{w.nama}</b><span className="text-[15px] text-abu">{w.nota ? `${w.nota} nota | ${angka(w.berat)} kg` : 'Belum pernah menyerahkan'}</span></span><AturOrang id={w.id} nama={w.nama} warga /></li>)}
              </ul>
            ) : <p className={`${KARTU} p-5 text-abu`}>Belum ada yang mendaftar. Bagikan kodenya lewat grup WA atau poster di mulut gang.</p>}
          </section>
        );
      })}
    </div>
  );
}
