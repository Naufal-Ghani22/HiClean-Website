import { Check, Clock, ShieldCheck } from '@phosphor-icons/react/dist/ssr';
import type { StatusKunjungan } from '@/lib/kunjungan';

const TAHAP = [
  { id: 1, label: 'Terjadwal' },
  { id: 2, label: 'Hari Jemput' },
  { id: 3, label: 'Petugas Tiba' },
  { id: 4, label: 'Selesai' },
] as const;

function indeksAktif(status: StatusKunjungan | null): number {
  if (status === 'selesai') return 4;
  if (status === 'tiba') return 3;
  if (status === 'hari_ini') return 2;
  return 1;
}

/** Pelacak penjemputan ala Gojek dengan profil petugas, notifikasi antrean rapi, dan progres 4 tahap. */
export function PelacakJemputan({
  status,
  namaPetugas,
  jamJemput,
  teksGiliran,
}: {
  status: StatusKunjungan | null;
  namaPetugas: string;
  jamJemput: string;
  teksGiliran: string;
}) {
  const aktif = indeksAktif(status);
  const inisial = namaPetugas
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="grid gap-4 rounded-[18px] border border-[#e5e9f0] bg-[#fafcfd] p-5">
      {/* Driver / Collector Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-hutan text-[14px] font-bold text-white">
            {inisial}
          </span>
          <div>
            <p className="flex items-center gap-1.5 text-[15px] font-bold text-tinta">
              <span>{namaPetugas}</span>
              <ShieldCheck weight="fill" size={16} className="text-[#168f4d]" />
            </p>
            <p className="mt-0.5 text-[12px] text-abu">
              Mitra Pengumpul Resmi · Jadwal {jamJemput} WIB
            </p>
          </div>
        </div>
      </div>

      {/* Clean Single-Line Queue Notification Strip */}
      <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#bbf7d0] bg-[#eef8f2] px-4 py-2.5 text-[12px]">
        <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#168f4d]">
          <Clock weight="bold" size={14} />
          <span>Giliran</span>
        </span>
        <b className="truncate text-right text-tinta">{teksGiliran}</b>
      </div>

      {/* Connected 4-Step Progress Bar */}
      <div className="border-t border-garis pt-4">
        <div className="grid grid-cols-4 gap-3">
          {TAHAP.map((t) => {
            const lewat = t.id < aktif;
            const kini = t.id === aktif;
            return (
              <div key={t.id} className="flex flex-col items-center text-center">
                <span
                  className={`grid size-7 place-items-center rounded-full text-[11px] font-bold transition-colors ${
                    lewat
                      ? 'bg-[#168f4d] text-white'
                      : kini
                        ? 'bg-[#eef8f2] text-[#168f4d] ring-2 ring-[#168f4d]'
                        : 'border border-garis bg-white text-abu'
                  }`}
                >
                  {lewat ? <Check weight="bold" size={13} /> : t.id}
                </span>
                <span className={`mt-2 text-[11px] leading-tight font-semibold ${kini || lewat ? 'text-tinta' : 'text-abu'}`}>
                  {t.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
