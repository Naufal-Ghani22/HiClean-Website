import { QrCode, UsersThree } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { KARTU, tombol } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { AturOrang } from '@/komponen/rt/Formulir';
import { angka } from '@/lib/angka';
import { daftarGang, daftarWarga } from '@/lib/data/rt';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Warga' };

export default async function HalamanWarga() {
  const p = await wajib('pengelola');
  const gang = await daftarGang(p);
  const warga = await daftarWarga(p);
  return (
    <div>
      <KepalaHalaman judul={warga.length ? `${warga.length} rumah terdaftar` : 'Warga'} keterangan="Warga mendaftar sendiri dengan kode gangnya." />
      {gang.length ? (
        <div className="grid gap-10">
          {gang.map((g) => {
            const isi = warga.filter((w) => w.gang_id === g.id);
            return (
              <Bagian key={g.id} judul={g.nama} aksi={<a href={`/stiker/${g.id}`} target="_blank" rel="noreferrer" className={tombol('polos', 'sedang', '-mr-3')}><QrCode weight="fill" size={20} /> Stiker rumah</a>}>
                <p className="-mt-2 mb-3 text-abu">{isi.length} dari {g.jumlah_rumah} rumah, kode <b className="text-tinta select-all">{g.kode}</b></p>
                {isi.length ? (
                  <ul className={`${KARTU} grid grid-cols-1 px-4 md:grid-cols-2 md:gap-x-10 md:px-7`}>
                    {isi.map((w) => <li key={w.id} className="flex items-center gap-3.5 border-b border-garis py-3 last:border-0 md:nth-last-2:odd:border-0"><span className="angka grid size-11 shrink-0 place-items-center rounded-kecil bg-embun pt-1 text-[19px] text-hutan">{w.no_rumah}</span><span className="min-w-0 flex-1"><b className="block truncate">{w.nama}</b><span className="text-[15px] text-abu">{w.nota ? `${w.nota} nota, ${angka(w.berat)} kg` : 'Belum pernah menyerahkan'}</span></span><AturOrang id={w.id} nama={w.nama} warga /></li>)}
                  </ul>
                ) : <p className={`${KARTU} p-5 text-abu`}>Belum ada yang mendaftar. Bagikan kodenya lewat grup WA atau tempel stiker di tiap rumah.</p>}
              </Bagian>
            );
          })}
        </div>
      ) : <Kosong ikon={<UsersThree weight="fill" size={32} />} judul="Belum ada gang">Tambah gang dulu di halaman Gang. Kodenya dipakai warga untuk mendaftar.</Kosong>}
    </div>
  );
}
