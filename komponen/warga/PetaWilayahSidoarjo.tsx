import { MapPin, NavigationArrow, Truck } from '@phosphor-icons/react/dist/ssr';
import type { StatusKunjungan } from '@/lib/kunjungan';

/** Peta lokasi wilayah penjemputan di Tulangan, Sidoarjo bergaya Gojek 3D live-map. */
export function PetaWilayahSidoarjo({
  namaGang,
  noRumah,
  menandai,
  status,
}: {
  namaGang: string;
  noRumah: number;
  menandai: number;
  status: StatusKunjungan;
}) {
  const teksStatus =
    status === 'selesai'
      ? 'Kunjungan wilayah selesai'
      : status === 'tiba'
        ? 'Petugas sedang berada di lokasi'
        : 'Rute aktif · Kec. Tulangan, Kab. Sidoarjo';

  return (
    <div className="overflow-hidden rounded-[18px] border border-[#e5e9f0] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      {/* Header Map Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-garis bg-[#fafcfd] px-4 py-3">
        <div className="flex items-center gap-2">
          <MapPin weight="fill" size={16} className="shrink-0 text-[#168f4d]" />
          <span className="text-[13px] font-bold text-tinta">
            {namaGang} · Tulangan, Sidoarjo
          </span>
        </div>
        <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#168f4d]">
          Rumah No. {noRumah}
        </span>
      </div>

      {/* Tilted 3D Gojek-Style Map with Live Pins */}
      <div className="relative h-56 w-full overflow-hidden bg-[#f1f5f9]">
        <img
          src="/gambar/peta-tulangan-gojek.jpg"
          alt={`Peta rute ${namaGang}, Tulangan, Sidoarjo`}
          className="size-full object-cover"
        />

        {/* Subtle Route Curve */}
        <svg viewBox="0 0 400 200" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          <path
            d="M 88 138 Q 185 110 265 86"
            fill="none"
            stroke="#168f4d"
            strokeWidth="3.5"
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
        </svg>

        {/* Pin 1: Rumah Warga */}
        <div className="absolute top-[58%] left-[22%] -translate-x-1/2 -translate-y-1/2">
          <div className="flex flex-col items-center">
            <span className="mb-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-tinta shadow-md">
              Rumah No. {noRumah}
            </span>
            <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-[#e11d48] text-white shadow-lg">
              <MapPin weight="fill" size={16} />
            </span>
          </div>
        </div>

        {/* Pin 2: Posisi Petugas */}
        <div className="absolute top-[34%] left-[66%] -translate-x-1/2 -translate-y-1/2">
          <div className="flex flex-col items-center">
            <span className="mb-1 rounded-full bg-[#168f4d] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-md">
              {status === 'tiba' ? 'Petugas Tiba' : 'Titik Mulai'}
            </span>
            <span className="relative grid size-9 place-items-center rounded-full border-2 border-white bg-[#168f4d] text-white shadow-lg">
              {status === 'tiba' && (
                <span className="absolute inset-0 animate-ping rounded-full bg-[#168f4d]/40" />
              )}
              <Truck weight="fill" size={17} className="relative" />
            </span>
          </div>
        </div>

        {/* Pin 3: Pos Gang */}
        <div className="absolute top-[22%] left-[38%] -translate-x-1/2 -translate-y-1/2 hidden sm:block">
          <span className="grid size-6 place-items-center rounded-full border-2 border-white bg-[#f59e0b] text-white shadow-md">
            <MapPin weight="fill" size={12} />
          </span>
        </div>

        <a
          href="https://www.google.com/maps/search/?api=1&query=-7.4795,112.6425"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-tinta shadow-md transition-colors hover:bg-[#f4f6fa]"
        >
          <NavigationArrow weight="fill" size={13} className="text-[#168f4d]" />
          <span>Buka Google Maps</span>
        </a>
      </div>

      {/* Footer Route Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12px] text-abu">
        <span>{teksStatus}</span>
        <span className="font-semibold text-tinta">{menandai} rumah siap jemput</span>
      </div>
    </div>
  );
}
