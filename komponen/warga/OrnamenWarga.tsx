import { CalendarCheck, HandHeart, Receipt, UserCircle } from '@phosphor-icons/react/dist/ssr';

const GAYA_WARNA: Record<'nota' | 'riwayat' | 'layanan' | 'akun', string> = {
  layanan: 'bg-[#eef8f2] text-[#168f4d] group-hover:bg-[#168f4d] group-hover:text-white',
  nota: 'bg-[#eff6ff] text-[#1d4ed8] group-hover:bg-[#1d4ed8] group-hover:text-white',
  riwayat: 'bg-[#fefce8] text-[#a16207] group-hover:bg-[#a16207] group-hover:text-white',
  akun: 'bg-[#f1f5f9] text-[#334155] group-hover:bg-[#334155] group-hover:text-white',
};

export function IkonTileWarga({ jenis }: { jenis: 'nota' | 'riwayat' | 'layanan' | 'akun' }) {
  const Ikon =
    jenis === 'nota'
      ? Receipt
      : jenis === 'riwayat'
        ? CalendarCheck
        : jenis === 'layanan'
          ? HandHeart
          : UserCircle;
  return (
    <span className={`grid size-11 shrink-0 place-items-center rounded-[12px] transition-colors ${GAYA_WARNA[jenis]}`}>
      <Ikon weight="fill" size={22} />
    </span>
  );
}
