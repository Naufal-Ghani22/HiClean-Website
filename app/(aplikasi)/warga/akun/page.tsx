import type { Metadata } from 'next';
import { PengaturanAkun } from '@/komponen/Akun';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Profil & Pengaturan Akun' };

export default async function Akun() {
  const p = await wajib('warga');
  const inisial = p.nama
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Profil & Pengaturan Akun"
        keterangan="Kelola biodata rumah tangga, kenyamanan tampilan, dan keamanan akun Anda."
      />

      {/* Profile Header Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="flex items-center gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-hutan text-[16px] font-bold text-white">
            {inisial}
          </span>
          <div>
            <h2 className="font-sans text-[17px] font-bold text-tinta">{p.nama}</h2>
            <p className="text-[12px] text-abu">
              Penghuni Rumah No. {p.no_rumah} · {p.nama_gang} ({p.nama_wilayah})
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#eef8f2] px-3 py-1 text-[11px] font-bold text-hutan">
          Akun Terverifikasi
        </span>
      </section>

      <PengaturanAkun nama={p.nama} contoh={p.contoh} />
    </div>
  );
}
