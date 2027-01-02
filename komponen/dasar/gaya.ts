/** Kelas tombol dipisah dari komponennya supaya bisa dipakai juga oleh tautan. */
const DASAR = 'inline-flex items-center justify-center gap-2.5 font-bold select-none transition-[background-color,background-position,transform,opacity] duration-200 ease-rem active:scale-[0.975] active:duration-75 disabled:opacity-45 disabled:active:scale-100 text-center';
const UKURAN = {
  besar: 'min-h-[58px] px-6 rounded-sedang text-[17px]',
  sedang: 'min-h-[46px] px-5 rounded-[13px] text-[15px]',
} as const;
const RUPA = {
  utama: 'gradasi-tombol text-white',
  aksi: 'bg-kuning text-kopi hover:bg-[#ffd25f]',
  lembut: 'bg-embun text-hutan hover:bg-[#d5e9dd]',
  polos: 'bg-transparent text-hutan hover:bg-embun',
  terang: 'bg-white/12 text-white hover:bg-white/20',
  bahaya: 'bg-bata-muda text-bata hover:bg-[#f7d3cb]',
} as const;

export const tombol = (rupa: keyof typeof RUPA = 'utama', ukuran: keyof typeof UKURAN = 'besar', tambah = '') =>
  `${DASAR} ${UKURAN[ukuran]} ${RUPA[rupa]} ${tambah}`;

export const KARTU = 'bg-white rounded-besar';
export const ISIAN = 'w-full min-h-[54px] rounded-sedang bg-latar px-4 text-[17px] font-semibold text-tinta placeholder:text-abu/70 placeholder:font-medium border-2 border-transparent focus:border-hutan focus:bg-white focus:outline-none aria-invalid:border-bata transition-colors';

const LENCANA = {
  netral: 'bg-latar text-tinta',
  baik: 'bg-embun text-hutan',
  perhatian: 'bg-kuning-muda text-kopi',
  gawat: 'bg-bata-muda text-bata',
  selesai: 'bg-hutan text-white',
} as const;
export const lencana = (rupa: keyof typeof LENCANA = 'netral', tambah = '') =>
  `inline-flex items-center rounded-full px-2.5 py-1 text-[13px] leading-none font-bold whitespace-nowrap ${LENCANA[rupa]} ${tambah}`;
