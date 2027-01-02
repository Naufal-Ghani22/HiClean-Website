import type { ReactNode } from 'react';

/** Dipasang ulang setiap pindah halaman, jadi isi baru masuk dengan pudar singkat, tidak berkedip. */
export default function PergantianHalaman({ children }: { children: ReactNode }) {
  return <div className="animasi-halaman">{children}</div>;
}
