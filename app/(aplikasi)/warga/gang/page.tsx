import { Megaphone } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { KARTU } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman } from '@/komponen/dasar/Halaman';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { rupiah } from '@/lib/angka';
import { pengumumanAktif } from '@/lib/data/umum';
import { isiGangWarga } from '@/lib/data/warga';
import { wajib } from '@/lib/sesi';
import { tanggalIndo, tanggalWib } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Gang' };

export default async function Gang() {
  const p = await wajib('warga');
  const { saldo, kas, harga, pengepul } = await isiGangWarga(p);
  const umum = await pengumumanAktif(p);
  return (
    <div>
      <KepalaHalaman judul={p.nama_gang} keterangan={p.nama_wilayah} />
      <div className="grid grid-cols-1 gap-x-10 gap-y-9 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-9">
          <section className="rounded-besar gradasi-hutan p-6 text-white sm:p-7">
            <h2 className="text-[19px] text-white/85">Kas gang</h2>
            <p className="angka mt-2 text-[clamp(44px,12vw,58px)]">{rupiah(saldo)}</p>
            <p className="mt-2 max-w-[40ch] text-white/80">Terkumpul dari warga yang menyisihkan hasil notanya.</p>
          </section>
          {kas.length > 0 && (
            <Bagian judul="Catatan kas">
              <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
                {kas.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-4 py-4">
                    <span><b className="block">{c.jumlah < 0 ? c.keperluan : 'Sedekahmu'}</b><span className="text-[15px] text-abu">{c.diterima_pada ? tanggalIndo(tanggalWib(c.diterima_pada)) : 'Menunggu diterima pengelola'}</span></span>
                    <b className={`angka pt-1 text-[20px] whitespace-nowrap ${c.jumlah < 0 ? 'text-abu' : ''}`}>{c.jumlah < 0 ? '-' : '+'}{rupiah(Math.abs(c.jumlah))}</b>
                  </li>
                ))}
              </ul>
            </Bagian>
          )}
        </div>
        <div className="grid gap-9">
          {umum.length > 0 && (
            <Bagian judul="Pengumuman">
              <ul className="grid gap-2.5">{umum.map((u) => <li key={u.id} className="flex gap-3.5 rounded-sedang bg-kuning-muda p-4 text-kopi"><Megaphone weight="fill" size={22} className="mt-0.5 shrink-0" /><span>{u.isi}</span></li>)}</ul>
            </Bagian>
          )}
          {harga.length > 0 && (
            <Bagian judul={`Harga beli ${pengepul}`}>
              <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
                {harga.map((h) => <li key={h.id} className="flex items-center gap-3.5 py-3.5"><IkonBarang ikon={h.ikon} className="size-10 shrink-0" /><b className="flex-1">{h.nama}</b><span className="whitespace-nowrap"><b className="angka text-[20px]">{rupiah(h.per_kg!)}</b> <span className="text-[15px] text-abu">per kg</span></span></li>)}
              </ul>
            </Bagian>
          )}
        </div>
      </div>
    </div>
  );
}
