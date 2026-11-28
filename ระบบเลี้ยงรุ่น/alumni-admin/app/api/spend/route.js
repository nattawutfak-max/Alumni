import { loadDB, saveDB, findGuest, addLog, readJson } from '@/lib/db';

// POST /api/spend  { code, amount, item? }
export async function POST(req) {
  const b = await readJson(req);
  const amount = parseInt(b.amount, 10);
  const db = loadDB();
  const g = findGuest(db, b.code);

  if (!g) return Response.json({ status: 'not_found', error: 'ไม่พบข้อมูล QR' }, { status: 404 });
  if (!Number.isFinite(amount) || amount <= 0)
    return Response.json({ error: 'จำนวนโทเคนไม่ถูกต้อง' }, { status: 400 });
  if (!g.checkedIn)
    return Response.json({ status: 'not_checked_in', error: 'ยังไม่ได้เช็กอินเข้างาน', guest: g }, { status: 409 });
  if (g.tokens < amount)
    return Response.json({ status: 'insufficient', error: 'โทเคนไม่พอ', guest: g }, { status: 409 });

  g.tokens -= amount;
  addLog(db, 'spend', g, { amount, item: String(b.item || '').slice(0, 60) });
  saveDB(db);
  return Response.json({ status: 'success', amount, guest: g });
}
