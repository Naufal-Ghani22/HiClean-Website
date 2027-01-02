export interface SegmenDonut {
  label: string;
  nilai: number;
  warna: string;
}

/** Grafik donat SVG ringan (SSR-safe) untuk ringkasan komposisi di dashboard. */
export function DonutAnalitik({
  data,
  tengahAngka,
  tengahLabel,
  satuan = '',
}: {
  data: SegmenDonut[];
  tengahAngka: string;
  tengahLabel: string;
  satuan?: string;
}) {
  const total = data.reduce((a, d) => a + Math.max(0, d.nilai), 0);
  const radius = 38;
  const keliling = 2 * Math.PI * radius;
  let offsetAkumulasi = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative size-28 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#eef2f6" strokeWidth="13" />
          {total > 0 &&
            data.map((d) => {
              const porsi = Math.max(0, d.nilai) / total;
              const panjang = porsi * keliling;
              const offset = -offsetAkumulasi;
              offsetAkumulasi += panjang;
              return (
                <circle
                  key={d.label}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={d.warna}
                  strokeWidth="13"
                  strokeDasharray={`${panjang} ${keliling}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[18px] font-bold leading-none text-tinta">{tengahAngka}</span>
          <span className="mt-0.5 text-[10px] font-medium text-abu">{tengahLabel}</span>
        </div>
      </div>

      <ul className="grid w-full min-w-0 flex-1 gap-2">
        {data.map((d) => {
          const persen = total > 0 ? Math.round((d.nilai / total) * 100) : 0;
          return (
            <li key={d.label} className="flex items-center justify-between gap-2 text-[12px]">
              <span className="flex min-w-0 items-center gap-2">
                <i className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.warna }} />
                <span className="truncate font-medium text-tinta">{d.label}</span>
              </span>
              <span className="shrink-0 font-semibold text-tinta">
                {d.nilai}
                {satuan} <span className="font-normal text-abu">({persen}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Cincin progres target ala super-app untuk memantau capaian harian/bulanan. */
export function CincinTarget({
  persen,
  judul,
  subjudul,
}: {
  persen: number;
  judul: string;
  subjudul: string;
}) {
  const aman = Math.max(0, Math.min(100, Math.round(persen)));
  const radius = 26;
  const keliling = 2 * Math.PI * radius;
  const panjang = (aman / 100) * keliling;

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-20 shrink-0">
        <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={radius} fill="none" stroke="#eef2f6" strokeWidth="7.5" />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#168f4d"
            strokeWidth="7.5"
            strokeDasharray={`${panjang} ${keliling}`}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-[16px] font-extrabold text-tinta">
          {aman}%
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[17px] font-bold leading-snug text-tinta">{judul}</p>
        <p className="mt-1 text-[13px] text-abu">{subjudul}</p>
      </div>
    </div>
  );
}

/** Grafik batang vertikal mini untuk tren mingguan di halaman utama dashboard. */
export function GrafikBatangMini({
  data,
  satuan = ' kg',
}: {
  data: { label: string; nilai: number }[];
  satuan?: string;
}) {
  const maks = Math.max(1, ...data.map((d) => d.nilai));
  return (
    <div className="grid grid-flow-col auto-cols-fr items-end gap-2.5 pt-2">
      {data.map((d, idx) => {
        const tinggi = Math.max(10, Math.round((d.nilai / maks) * 100));
        const terakhir = idx === data.length - 1;
        return (
          <div key={d.label} className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold text-abu">
              {d.nilai > 0 ? `${Math.round(d.nilai)}${satuan}` : '0'}
            </span>
            <div className="flex h-20 w-full items-end justify-center rounded-[6px] bg-[#f4f6fa] p-1">
              <div
                className={`w-full rounded-[4px] transition-all ${terakhir ? 'bg-hutan' : 'bg-[#6fd398]'}`}
                style={{ height: `${tinggi}%` }}
              />
            </div>
            <span className="truncate text-[10px] font-medium text-abu">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
