import { ArrowRight, ChatCircleText, Check } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { AturGang, TambahGang, type BahanGang } from '@/komponen/rt/AturGang';
import { Pengganti } from '@/komponen/rt/Pengganti';
import { angka } from '@/lib/angka';
import { jadwalMinggu, pengingatGang, type KunjunganRt } from '@/lib/data/rt';
import { bacaStatus } from '@/lib/kunjungan';
import { teksPengingat } from '@/lib/pengingat';
import { wajib, type Pengguna } from '@/lib/sesi';
import { HARI_PENDEK, jamIndo, NAMA_HARI, tambahHari, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Jadwal minggu ini' };

function isiStatus(k: KunjunganRt, p: Pengguna): { teks: string; rupa: string } {
  const s = bacaStatus(k, p.sekarang);
  if (s === 'selesai') return { teks: `${angka(k.berat)} kg`, rupa: 'bg-embun text-hutan' };
  if (s === 'tiba') return { teks: 'Sedang di gang', rupa: 'bg-daun text-tinta' };
  if (s === 'tidak_datang') return { teks: 'Tidak datang', rupa: 'bg-bata-muda text-bata' };
  if (k.berhalangan_pada) return { teks: 'Perlu pengganti', rupa: 'bg-kuning text-kopi' };
  return { teks: k.rumah ? `${k.rumah} rumah` : 'Belum ada tanda', rupa: 'bg-latar text-abu' };
}

export default async function Jadwal() {
  const p = await wajib('pengelola');
  const { senin, minggu, gang, petugas, laporan, adaHarga } = await jadwalMinggu(p);
  const h = await headers();
  const asal = h.get('host') ?? '';
  const bahan = new Map<string, BahanGang>();
  for (const g of gang) {
    const i = await pengingatGang(p, g.id);
    bahan.set(g.id, {
      ...g, petugas: petugas.filter((x) => x.aktif).map(({ id, nama }) => ({ id, nama })),
      pengingat: i?.depan ? teksPengingat({ gang: g.nama, ...i.depan, harga: i.harga, alamat: asal, kode: g.kode }) : null,
    });
  }
  const perlu = minggu.filter((k) => k.berhalangan_pada && !k.tiba_pada && k.tanggal >= p.hariIni);
  const tandai = minggu.filter((k) => k.tanggal >= p.hariIni).reduce((a, k) => a + k.rumah, 0);
  const langkah = [
    { sudah: gang.length > 0, teks: 'Tambah gang pertama' },
    { sudah: petugas.length > 0, teks: 'Daftarkan pengepul', ke: '/rt/warga' },
    { sudah: gang.some((g) => g.hari), teks: 'Pasang hari jemputnya' },
    { sudah: adaHarga, teks: 'Isi harga per kg', ke: '/rt/harga' },
    { sudah: gang.some((g) => g.warga > 0), teks: 'Bagikan kode gang ke warga' },
  ];
  const baru = langkah.some((l) => !l.sudah);
  // Hari tanpa jemputan dipersempit supaya plang gang di hari lainnya muat utuh.
  const lebarHari = Array.from({ length: 7 }, (_, i) => (minggu.some((k) => k.tanggal === tambahHari(senin, i)) ? 'minmax(164px, 2fr)' : 'minmax(0, 1fr)'));

  const Kartu = ({ k }: { k: KunjunganRt }) => {
    const s = isiStatus(k, p);
    return (
      <AturGang g={bahan.get(k.gang_id)!} className="block w-full rounded-sedang bg-white p-3.5 text-left transition-colors hover:bg-embun">
        <span className="plang text-[14px]">{k.gang}</span>
        <span className="mt-3 flex items-baseline justify-between gap-2"><b className="angka text-[20px]">{jamIndo(k.jam)}</b></span>
        <span className="block truncate text-[15px] text-abu">{k.pengepul}</span>
        <span className={`mt-2.5 inline-block rounded-[8px] px-2.5 py-1 text-[14px] font-bold ${s.rupa}`}>{s.teks}</span>
      </AturGang>
    );
  };

  return (
    <div>
      <KepalaHalaman judul="Jadwal minggu ini" keterangan={gang.length ? `${gang.length} gang | ${tandai} rumah menunggu dijemput` : p.nama_wilayah}><TambahGang /></KepalaHalaman>

      {baru && (
        <section className={`${KARTU} mb-8 p-6 sm:p-8`}>
          <h2 className="text-[25px]">Siapkan {p.nama_wilayah}</h2>
          <ol className="mt-5 grid gap-1 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
            {langkah.map((l, i) => {
              const isi = <><span className={`angka grid size-10 shrink-0 place-items-center rounded-[12px] pt-1 text-[18px] ${l.sudah ? 'bg-hutan text-white' : 'bg-kuning text-kopi'}`}>{l.sudah ? <Check weight="bold" size={18} className="-mt-1" /> : i + 1}</span><b className={`leading-snug ${l.sudah ? 'text-abu' : ''}`}>{l.teks}</b></>;
              const gaya = 'flex items-center gap-3 rounded-sedang p-2 lg:flex-col lg:items-start lg:bg-latar lg:p-4';
              return <li key={l.teks}>{l.ke && !l.sudah ? <Link href={l.ke} className={`${gaya} h-full hover:bg-embun`}>{isi}</Link> : <div className={`${gaya} h-full`}>{isi}</div>}</li>;
            })}
          </ol>
        </section>
      )}

      {(perlu.length > 0 || laporan > 0) && (
        <section aria-label="Perlu tindakan" className="mb-8 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
          {perlu.length > 0 && <Pengganti kunjungan={perlu.map((k) => ({ id: k.id, gang: k.gang, tanggal: k.tanggal }))} nama={perlu[0]!.pengepul} idLama={perlu.map((k) => k.pengepul_id)} petugas={petugas.filter((x) => x.aktif).map(({ id, nama }) => ({ id, nama }))} />}
          {laporan > 0 && (
            <Link href="/rt/laporan" className={`${KARTU} flex items-center gap-4 p-6 transition-colors hover:bg-embun`}>
              <ChatCircleText weight="fill" size={36} className="shrink-0 text-hutan" />
              <span className="flex-1"><b className="font-rambu block text-[21px] leading-tight font-extrabold">{laporan} nota dipersoalkan</b><span className="text-abu">Warga menunggu jawaban</span></span>
              <ArrowRight weight="bold" size={20} className="text-hutan" />
            </Link>
          )}
        </section>
      )}

      {/* Papan minggu: tujuh kolom di layar lebar, daftar hari di ponsel. */}
      {minggu.length > 0 && (
        <section aria-label="Papan minggu" className="grid grid-cols-1 gap-5 xl:grid-cols-(--papan) xl:gap-2" style={{ '--papan': lebarHari.join(' ') } as React.CSSProperties}>
          {Array.from({ length: 7 }, (_, i) => {
            const t = tambahHari(senin, i);
            const isi = minggu.filter((k) => k.tanggal === t);
            const ini = t === p.hariIni;
            return (
              <div key={t} className={`min-w-0 xl:min-h-[300px] xl:rounded-besar xl:p-2 ${ini ? 'xl:bg-[#d3e7db]' : 'xl:bg-[#e9f1ec]'} ${isi.length ? '' : ini ? 'max-xl:rounded-sedang max-xl:bg-embun max-xl:px-4 max-xl:py-3' : 'max-xl:hidden'}`}>
                <h2 className="mb-2.5 flex items-baseline gap-2 text-[20px] xl:px-2 xl:pt-2 xl:text-[18px]"><span className="xl:hidden">{NAMA_HARI[i + 1]}</span><span className="max-xl:hidden">{HARI_PENDEK[i + 1]}</span><span className="font-sans text-[15px] font-semibold tracking-normal text-abu"><span className="xl:hidden">{tanggalPendek(t)}</span><span className="max-xl:hidden">{Number(t.slice(8))}</span></span>{ini && <b className="font-sans ml-auto rounded-[7px] xl:hidden bg-hutan px-2 py-0.5 text-[13px] tracking-normal text-white">Kini</b>}</h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-1">{isi.map((k) => <Kartu key={k.id} k={k} />)}</div>
                {!isi.length && ini && <p className="text-abu xl:hidden">Tidak ada jemputan hari ini.</p>}
              </div>
            );
          })}
        </section>
      )}

      {gang.length > 0 && (
        <section className="mt-11">
          <h2 className="mb-3.5 text-[25px]">Semua gang</h2>
          <ul className={`${KARTU} divide-y divide-garis px-4 sm:px-6`}>
            {gang.map((g) => (
              <li key={g.id}>
                <AturGang g={bahan.get(g.id)!} className="-mx-2 grid w-[calc(100%+16px)] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 rounded-sedang px-2 py-4 text-left transition-colors hover:bg-latar lg:grid-cols-[210px_1.2fr_1fr_1fr_auto]">
                  <span><span className="plang text-[15px]">{g.nama}</span></span>
                  <span className="col-start-1 row-start-2 font-semibold lg:col-auto lg:row-auto">{g.hari ? `Setiap ${NAMA_HARI[g.hari]}, ${jamIndo(g.jam!)}` : <span className="text-bata">Hari belum dipasang</span>}</span>
                  <span className="text-abu max-lg:hidden">{g.pengepul ?? 'Belum ada pengepul'}</span>
                  <span className="text-abu max-lg:hidden">{g.warga} dari {g.jumlah_rumah} rumah</span>
                  <span className="row-span-2 rounded-[12px] bg-embun px-4 py-2.5 font-bold text-hutan lg:row-auto">Atur</span>
                </AturGang>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
