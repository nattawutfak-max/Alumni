import { loadDB, saveDB, readJson, addLog } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req, { params }) {
  const { id } = await params;
  const body = await readJson(req);
  const amount = Number(body.amount);
  if (!Number.isSafeInteger(amount) || amount < 1) {
    return Response.json({ error: 'จำนวนโทเคนต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป' }, { status: 400 });
  }

  const db = loadDB();
  const guest = db.guests.find((item) => item.id === id);
  if (!guest) return Response.json({ error: 'ไม่พบผู้เข้าร่วมงาน' }, { status: 404 });
  const balance = Number(guest.tokens) || 0;
  if (!Number.isSafeInteger(balance) || balance < 0 || balance + amount > Number.MAX_SAFE_INTEGER) {
    return Response.json({ error: 'ยอดโทเคนเกินค่าที่ระบบรองรับ' }, { status: 400 });
  }

  guest.tokens = balance + amount;
  addLog(db, 'topup', guest, { amount, balance });
  saveDB(db);
  return Response.json({ id: guest.id, tokens: guest.tokens });
}
