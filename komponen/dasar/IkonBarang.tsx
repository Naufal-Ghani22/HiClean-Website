/** Ikon jenis barang. Datar, dua warna, tanpa garis tepi. */
const GAMBAR: Record<string, React.ReactNode> = {
  kardus: (<><path fill="#c99a5b" d="M5 14 20 8l15 6v17l-15 6-15-6Z" /><path fill="#a97b40" d="M20 20v17l15-6V14Z" /><path fill="#e3bd86" d="m5 14 15 6 15-6-15-6Z" /><path fill="#f6e3c2" d="m12 11.200 15 6V22l-3.500 1.400v-4.800L8.500 12.600Z" /></>),
  botol: (<><path fill="#1fb25a" d="M17 4h6v4h-6Z" /><path fill="#8fd6c9" d="M17 9h6v3c0 2.500 5 3.500 5 8v13a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V20c0-4.500 5-5.500 5-8Z" /><path fill="#fff" d="M12 22h16v7H12Z" /><path fill="#0f5c42" d="M12 24.500h16v2H12Z" /></>),
  besi: (<><path fill="#6f8279" d="M6 8h28v6H24v12h10v6H6v-6h10V14H6Z" /><path fill="#93a69c" d="M6 8h28v2.500H6ZM6 26h10v2.500H6ZM24 26h10v2.500H24Z" /></>),
  kertas: (<><path fill="#a9c6b7" d="M11 6h19v25H11Z" transform="rotate(9 20 19)" /><path fill="#dcebe2" d="M8 7h16l6 6v22H8Z" /><path fill="#8fb3a1" d="M24 7v6h6Z" /><path fill="#5d8571" d="M13 17h13v2H13Zm0 5h13v2H13Zm0 5h8v2h-8Z" /></>),
  kaleng: (<><path fill="#b9c7c0" d="M11 9h18v23H11Z" /><path fill="#1fb25a" d="M11 13h18v13H11Z" /><path fill="#0f5c42" d="M22 13h7v13h-7Z" /><path fill="#dfe8e3" d="M13 6h14l2 3H11Z" /><path fill="#93a69c" d="M11 32h18l-2 3H13Z" /></>),
  lain: (<><path fill="#7fa893" d="M9 15c0-4 4-6 11-6s11 2 11 6l2 17c0 2-2 4-4 4H11c-2 0-4-2-4-4Z" /><path fill="#5d8571" d="M20 9c7 0 11 2 11 6l2 17c0 2-2 4-4 4h-9Z" /><path fill="#0f5c42" d="M14 4h12l-3 6h-6Z" /></>),
};

export function IkonBarang({ ikon, className = 'size-9' }: { ikon: string; className?: string }) {
  return <svg viewBox="0 0 40 40" className={className} aria-hidden="true">{GAMBAR[ikon] ?? GAMBAR.lain}</svg>;
}
