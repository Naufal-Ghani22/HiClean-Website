/** Mobil pickup dari logo, menghadap ke kanan. Dipakai di denah, rute, dan halaman muka. */
export function Pickup({ badan = '#0f5c42', muatan = '#1fb25a', className = '' }: { badan?: string; muatan?: string | null; className?: string }) {
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true">
      {muatan && <path transform="translate(0 29)" fill={muatan} fillRule="evenodd" d="M10 17C2 -6 14 -25 45 -28C48 -2 36 16 14.5 17C18 4 24 -5 33 -13C21 -7 13 3 10 17Z" />}
      <g transform="translate(0 30)" fill={badan}>
        <path fillRule="evenodd" d="M4 21H51V7Q51 3 55 3H73Q76.5 3 78.5 6L87.5 20L95 22Q100 23.3 100 28V38Q100 42 96 42H89.5A11 11 0 0 0 67.5 42H33.5A11 11 0 0 0 11.5 42H4Q0 42 0 38V25Q0 21 4 21ZM59 10.5V20H78.5L73.2 11.6Q72.5 10.5 71.2 10.5Z" />
        <path d="M15 42a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0ZM71 42a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" />
      </g>
    </svg>
  );
}

export function Logo({ putih = false, className = 'h-10' }: { putih?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Ikon logo */}
      <img
        src="/logo-ecova.svg"
        alt=""
        aria-hidden="true"
        className={`h-full w-auto ${putih ? 'brightness-0 invert' : ''}`}
      />
      <span
        className={`font-rambu pt-[0.16em] text-[1.6em] leading-none font-black tracking-[-0.03em] ${
          putih ? 'text-white' : 'text-hutan'
        }`}
      >
        ECOVA
      </span>
    </span>
  );
}
