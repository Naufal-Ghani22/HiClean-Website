/** Ikon jenis barang bergaya garis tipis minimalis (Apple-style monochrome/forest). */
const GARIS: Record<string, React.ReactNode> = {
  kardus: (
    <>
      <path d="M12 3.5 4.5 7.5v9L12 20.5l7.5-4v-9L12 3.5Z" />
      <path d="M4.5 7.5 12 11.5l7.5-4M12 11.5v9M8.25 5.5l7.5 4" />
    </>
  ),
  botol: (
    <>
      <path d="M10 3h4v2.5l2.5 2.5v11a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V8L10 5.5V3Z" />
      <path d="M7.5 12h9M7.5 16h9" />
    </>
  ),
  besi: (
    <>
      <path d="M5 5h14v3h-5v8h5v3H5v-3h5V8H5V5Z" />
    </>
  ),
  kertas: (
    <>
      <path d="M7 3.5h7.5L18.5 7.5v13h-11.5v-17Z" />
      <path d="M14.5 3.5v4h4M9.5 12h6M9.5 15.5h4" />
    </>
  ),
  kaleng: (
    <>
      <rect x="7" y="4.5" width="10" height="15" rx="2" />
      <path d="M7 9h10M7 15h10" />
    </>
  ),
  lain: (
    <>
      <path d="M8 7h8l1.5 12.5a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5L8 7Z" />
      <path d="M10 7V5a2 2 0 0 1 4 0v2" />
    </>
  ),
};

export function IkonBarang({ ikon, className = 'size-8' }: { ikon: string; className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-embun text-hutan ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[55%]"
      >
        {GARIS[ikon] ?? GARIS.lain}
      </svg>
    </span>
  );
}
