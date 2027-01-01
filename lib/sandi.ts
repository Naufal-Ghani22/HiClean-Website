import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const turunkan = promisify(scrypt) as (sandi: string, garam: Buffer, panjang: number) => Promise<Buffer>;

export async function acakSandi(sandi: string): Promise<string> {
  const garam = randomBytes(16);
  return `${garam.toString('hex')}:${(await turunkan(sandi, garam, 64)).toString('hex')}`;
}

export async function cocokSandi(sandi: string, simpanan: string): Promise<boolean> {
  const [garam, hash] = simpanan.split(':');
  if (!garam || !hash) return false;
  const asli = Buffer.from(hash, 'hex');
  const coba = await turunkan(sandi, Buffer.from(garam, 'hex'), 64);
  return asli.length === coba.length && timingSafeEqual(asli, coba);
}

/** Tanpa 0/O dan 1/I/L, karena kode gang dan sandi sementara sering dibacakan atau disalin dari kertas. */
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const kodeAcak = (panjang: number) => Array.from({ length: panjang }, () => HURUF[randomInt(HURUF.length)]).join('');

/** Yang disimpan di basis data hanya sidik tokennya, jadi bocoran tabel sesi tidak bisa dipakai masuk. */
export const buatToken = () => randomBytes(32).toString('base64url');
export const sidikToken = (token: string) => createHash('sha256').update(token).digest('hex');
