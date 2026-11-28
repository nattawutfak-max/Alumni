import qrcode from 'qrcode-generator';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { code } = await params;
  if (!/^SPU\d{2,3}-\d{3,}$/.test(code)) {
    return Response.json({ error: 'Invalid ticket code' }, { status: 400 });
  }

  const qr = qrcode(0, 'M');
  qr.addData(code);
  qr.make();
  return new Response(qr.createSvgTag(5, 3), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
