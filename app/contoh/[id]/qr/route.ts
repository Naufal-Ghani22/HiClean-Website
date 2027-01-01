import QRCode from 'qrcode';
import { uuidSah } from '@/lib/data/umum';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSah(id)) return new Response('Tidak ditemukan', { status: 404 });
  const h = req.headers;
  const asal = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  const svg = await QRCode.toString(`${asal}/contoh/${id}`, { type: 'svg', margin: 0, color: { dark: '#12241d', light: '#ffffff' } });
  return new Response(svg, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'private, max-age=3600' } });
}
