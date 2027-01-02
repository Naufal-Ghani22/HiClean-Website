const R = 6_371_000;
const rad = (d: number) => (d * Math.PI) / 180;

/** Jarak lurus dua titik di permukaan bumi dalam meter. */
export function jarakMeter(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
}

/** '24 m' atau '1,3 km' */
export const sebutJarak = (m: number): string => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);

/** Tautan rute Google Maps. Hanya dibuat kalau titik gangnya memang sudah disimpan. */
export const tautanPeta = (t: { lat: number | null; lng: number | null }): string | undefined =>
  t.lat === null || t.lng === null ? undefined : `https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}&travelmode=driving`;
