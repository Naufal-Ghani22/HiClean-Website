import { Trophy } from '@phosphor-icons/react/dist/ssr';

interface GangKinerja {
  id: string;
  nama: string;
  warga: number;
  jumlah_rumah: number;
}

export function PeringkatWilayah({ gang }: { gang: GangKinerja[] }) {
  const urut = [...gang]
    .map((g) => ({
      ...g,
      persen: g.jumlah_rumah > 0 ? Math.min(100, Math.round((g.warga / g.jumlah_rumah) * 100)) : 0,
    }))
    .sort((a, b) => b.persen - a.persen || b.warga - a.warga);

  return (
    <section className="rounded-[16px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-sans text-[15px] font-semibold text-tinta">Peringkat Kinerja Wilayah</h2>
          <p className="text-[12px] text-abu">Berdasarkan tingkat keaktifan rumah tangga</p>
        </div>
        <Trophy weight="fill" size={20} className="text-[#f59e0b]" />
      </div>

      {urut.length > 0 ? (
        <ul className="grid gap-3">
          {urut.map((g, idx) => {
            const tier = g.persen >= 75 ? 'Zona Emas' : g.persen >= 40 ? 'Zona Aktif' : 'Tahap Tumbuh';
            const tierKelas =
              g.persen >= 75
                ? 'bg-[#fefce8] text-[#a16207]'
                : g.persen >= 40
                  ? 'bg-[#eef8f2] text-hutan'
                  : 'bg-[#f4f6fa] text-abu';
            return (
              <li
                key={g.id}
                className="flex items-center justify-between gap-3 rounded-[12px] border border-garis bg-[#fafcfd] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[12px] font-bold text-tinta border border-garis">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-tinta">{g.nama}</p>
                    <p className="text-[11px] text-abu">
                      {g.warga}/{g.jumlah_rumah} rumah ({g.persen}%)
                    </p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tierKelas}`}>
                  {tier}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[13px] text-abu">Belum ada data wilayah untuk diperingkatkan.</p>
      )}
    </section>
  );
}
