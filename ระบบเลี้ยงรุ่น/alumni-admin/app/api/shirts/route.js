import { loadDB, saveDB, readJson } from '@/lib/db';

export const dynamic = 'force-dynamic';

const DEFAULT_SHIRTS = [
  { id: 'shirt-M', name: 'เสื้อรุ่น Alumni Reunion', size: 'M', price: 450, stock: 35, status: 'พร้อมจำหน่าย' },
  { id: 'shirt-L', name: 'เสื้อรุ่น Alumni Reunion', size: 'L', price: 450, stock: 42, status: 'พร้อมจำหน่าย' },
  { id: 'shirt-XL', name: 'เสื้อรุ่น Alumni Reunion', size: 'XL', price: 450, stock: 8, status: 'สินค้าใกล้หมด' },
];

export async function GET() {
  const db = loadDB();
  if (!Array.isArray(db.shirts)) {
    db.shirts = DEFAULT_SHIRTS;
    saveDB(db);
  }
  return Response.json(db.shirts);
}

export async function PUT(request) {
  const body = await readJson(request);
  if (!Array.isArray(body.shirts)) return Response.json({ error: 'รูปแบบรายการเสื้อไม่ถูกต้อง' }, { status: 400 });

  const ids = new Set();
  for (const item of body.shirts) {
    const id = String(item.id ?? '').trim();
    const name = String(item.name ?? '').trim();
    const size = String(item.size ?? '').trim();
    const price = Number(item.price);
    const stock = Number(item.stock ?? 0);
    if (!id || !name || !size || ids.has(id)) return Response.json({ error: 'กรุณาระบุสินค้า ไซซ์ และรหัสที่ไม่ซ้ำกัน' }, { status: 400 });
    if (![price, stock].every(Number.isSafeInteger) || price < 0 || stock < 0) {
      return Response.json({ error: 'ราคาและสต็อกต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป' }, { status: 400 });
    }
    ids.add(id);
  }

  const db = loadDB();
  db.shirts = body.shirts.map((item) => ({
    ...item,
    id: String(item.id).trim(),
    name: String(item.name).trim(),
    size: String(item.size).trim(),
    price: Number(item.price),
    stock: Number(item.stock ?? 0),
    status: String(item.status ?? 'พร้อมจำหน่าย'),
  }));
  saveDB(db);
  return Response.json(db.shirts);
}
