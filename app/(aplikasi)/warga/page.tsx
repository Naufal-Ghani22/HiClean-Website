import { ArrowRight, CalendarCheck, Megaphone } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArenaRute } from '@/komponen/arena/ArenaRute';
import { KARTU, tombol } from '@/komponen/dasar/gaya';
import { Bagian, Kosong, TautanBagian } from '@/komponen/dasar/Halaman';
import { bacaHadir, DeretHadir } from '@/komponen/Status';
import { TandaiBarang } from '@/komponen/warga/TandaiBarang';
import type { RumahArena } from '@/lib/arena';
import { angka, rupiah } from '@/lib/angka';
import { arenaWarga } from '@/lib/data/arena';
import { pengumumanAktif } from '@/lib/data/umum';
import { berandaWarga } from '@/lib/data/warga';
import { bacaStatus, masihBisaMenandai } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { awalBesar, bagianHari, hariKe, hariTanggal, jamIndo, NAMA_HARI, sebutHari, selisihHari, tambahHari, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Jadwal jemput' };

export default async function BerandaWarga() {
  const p = await wajib('warga');
  const { depan: k, riwayat, harga, tanda, antrean, lewat, jumlahRumah, nota, notaHariIni } = await berandaWarga(p);
  const umum = await pengumumanAktif(p);
  if (!k) return <div className="max-w-[640px]"><Kosong ikon={<CalendarCheck weight="fill" size={32} />} judul="Jadwal gangmu sedang disiapkan">Pengelola belum memasang hari jemputnya. Begitu ada, tanggal dan nama petugasnya muncul di sini.</Kosong></div>;

  const s = bacaStatus(k, p.sekarang);
  const bisa = masihBisaMenandai(k.tanggal, p.sekarang) && !k.tiba_pada;
  const sebut = sebutHari(k.tanggal, p.hariIni);
  const batas = `${selisihHari(p.hariIni, k.tanggal) === 1 ? 'nanti malam' : NAMA_HARI[hariKe(tambahHari(k.tanggal, -1))]} pukul 20.00`;
  const punya = !!tanda?.kantong;
  const statusRumah: RumahArena['status'] = notaHariIni ? 'selesai' : lewat ? 'lewat' : punya ? 'menandai' : 'terdaftar';
  const arena = await arenaWarga(p, k.id, k.tanggal, k.pengepul, statusRumah);
  const rute = arena.rute[0]!.titik;
  const giliran = rute.findIndex((t) => t.gang === p.gang_id);
  const belumSelesai = rute.slice(0, giliran).filter((t) => t.status !== 'selesai').length;
  const datang = riwayat.filter((x) => bacaHadir(x) !== 'tidak').length;
  const belumCocok = nota.find((n) => !n.disetujui && !n.dilaporkan && n.id !== notaHariIni?.id);

  const judul = s === 'tiba' ? `${k.pengepul} ada di gangmu`
    : s === 'selesai' ? 'Jemputan minggu ini selesai'
      : s === 'tidak_datang' ? `${k.pengepul} tidak datang hari ini`
        : `${awalBesar(sebut)}${sebut === 'hari ini' ? ` pukul ${jamIndo(k.jam)}` : ` ${bagianHari(k.jam)}, ${jamIndo(k.jam)}`}`;
  const ket = s === 'tiba' ? (notaHariIni ? 'Barangmu sudah ditimbang.' : lewat ? `Rumahmu dilewati. Alasannya: ${lewat}.` : !punya ? 'Bawa barangmu ke depan rumah, tetap ditimbang.' : antrean === 0 ? 'Rumahmu giliran berikutnya.' : `${antrean} rumah lagi sebelum rumahmu.`)
    : s === 'selesai' ? (notaHariIni ? `${angka(notaHariIni.berat)} kg sudah dibayar tunai.` : lewat ? `Rumahmu dilewati. Alasannya: ${lewat}.` : `Berikutnya ${hariTanggal(tambahHari(k.tanggal, 7))}.`)
      : s === 'tidak_datang' ? 'Kejadian ini tercatat dan pengelola sudah bisa melihatnya.'
        : k.berhalangan_pada ? `${k.pengepul} berhalangan. Pengelola sedang menunjuk pengganti.`
          : k.diganti ? `${k.pengepul} datang menggantikan ${k.pengepul_tetap}.`
            : k.konfirmasi_pada ? `${k.pengepul} sudah memastikan datang ke ${k.gang}.`
              : `${k.pengepul} datang ke ${k.gang}, berapa pun isinya.`;
  const peta = s === 'tiba' ? `${k.pengepul} tiba pukul ${jamIndo(k.tiba_pada!)}` : s === 'selesai' ? `Selesai pukul ${jamIndo(k.selesai_pada ?? k.tiba_pada!)}`
    : s === 'hari_ini' ? (belumSelesai ? `${belumSelesai} gang lagi sebelum gangmu` : 'Gangmu yang berikutnya')
      : `Gangmu urutan ke-${giliran + 1} dari ${rute.length} gang`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:items-start">
      <div className="grid gap-6">
        <section className="rounded-besar gradasi-hutan p-6 text-white sm:p-7">
          <p className="font-semibold text-white/80">{hariTanggal(k.tanggal)}</p>
          <h1 className="mt-1.5 text-[clamp(31px,8.4vw,42px)]">{judul}</h1>
          <p className="mt-2.5 text-[17px] text-white/85">{ket}</p>
          <div className="mt-6">
            {notaHariIni ? (
              <div className="grid gap-4">
                <p className="angka text-[clamp(48px,14vw,64px)] text-kuning">{rupiah(notaHariIni.total)}</p>
                <Link href={`/warga/nota/${notaHariIni.id}`} className={tombol('aksi')}>Lihat notanya</Link>
              </div>
            ) : s === 'selesai' || s === 'tidak_datang' || lewat ? null
              : <TandaiBarang kunjungan={k.id} tanda={tanda} harga={harga} bisa={bisa} batas={batas} pengepul={k.pengepul} jumlahRumah={jumlahRumah} noRumah={p.no_rumah ?? 0} foto={!!process.env.GEMINI_API_KEY} />}
          </div>
        </section>

        {belumCocok && (
          <Link href={`/warga/nota/${belumCocok.id}`} className={`${KARTU} flex items-center gap-4 p-5 transition-colors hover:bg-embun`}>
            <span className="min-w-0 flex-1"><b className="block text-[17px]">Nota {tanggalPendek(belumCocok.tanggal)}</b><span className="text-abu">Sudah cocok dengan uangmu?</span></span>
            <b className="angka pt-1 text-[22px]">{rupiah(belumCocok.total)}</b><ArrowRight weight="bold" size={20} className="shrink-0 text-hutan" />
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <ArenaRute {...arena} kartu={false} fokus={s === 'tiba' || s === 'selesai' ? p.gang_id! : undefined} sasaran={{ gang: p.gang_id!, no: p.no_rumah! }} tinggi="h-[250px] sm:h-[340px]"
          keterangan={`Denah rute ${k.pengepul}: ${rute.map((t) => `${t.nama} pukul ${t.jam}`).join(', ')}. ${peta}.`}>
          <p className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-4"><b className="text-[17px]">{peta}</b><span className="text-[15px] text-abu">Rumah No. {p.no_rumah}</span></p>
        </ArenaRute>

        {umum.length > 0 && (
          <ul className="grid gap-2.5">{umum.slice(0, 2).map((u) => <li key={u.id} className="flex gap-3.5 rounded-sedang bg-kuning-muda p-4 text-kopi"><Megaphone weight="fill" size={22} className="mt-0.5 shrink-0" /><span>{u.isi}</span></li>)}</ul>
        )}
      </div>

      {riwayat.length > 0 && (
        <Bagian judul={`Datang ${datang} dari ${riwayat.length} minggu`} aksi={<TautanBagian ke="/warga/riwayat">Riwayat</TautanBagian>}>
          <div className={`${KARTU} p-5`}><DeretHadir riwayat={riwayat} sekarang={p.sekarang} /></div>
        </Bagian>
      )}
    </div>
  );
}
