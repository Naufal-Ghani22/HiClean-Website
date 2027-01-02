import 'server-only';
import { headers } from 'next/headers';

/** Alamat situs dilihat dari permintaan yang masuk, dipakai untuk tautan yang dibagikan dan kode QR. */
export async function asalSitus(): Promise<string> {
  const h = await headers();
  return `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
}
