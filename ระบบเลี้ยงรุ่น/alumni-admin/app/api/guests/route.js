import { loadDB, saveDB, newGuest, nextCode, readJson, DEFAULT_TOKENS, MIN_GENERATION } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/guests — รายชื่อทั้งหมด
export async function GET() {
  return Response.json(loadDB().guests);
}

// POST /api/guests  { name, generation, tokens? } — เพิ่มผู้ร่วมงาน
export async function POST(req) {
  const b = await readJson(req);
  const name = String(b.name || '').trim();
  const generation = parseInt(b.generation, 10);
  if (!name) return Response.json({ error: 'กรุณากรอกชื่อ' }, { status: 400 });
  if (!Number.isFinite(generation)) return Response.json({ error: 'กรุณากรอกรุ่น' }, { status: 400 });
  if (generation < MIN_GENERATION)
    return Response.json({ error: `รุ่นต้องไม่ต่ำกว่า ${MIN_GENERATION}` }, { status: 400 });
  const t = parseInt(b.tokens, 10);
  const tokens = Number.isFinite(t) && t >= 0 ? t : DEFAULT_TOKENS;

  const db = loadDB();
  const orderId = String(b.orderId || '').trim();
  if (orderId) {
    const existingOrder = db.guests.find((guest) => guest.orderId === orderId);
    if (existingOrder) return Response.json(existingOrder);
  }
  const email = String(b.email || '').trim().toLowerCase();
  if (email && db.guests.some((guest) => String(guest.email || '').trim().toLowerCase() === email)) {
    return Response.json({ error: 'อีเมลนี้มีอยู่ในรายการแล้ว' }, { status: 409 });
  }
  const guest = newGuest(name, generation, tokens, nextCode(db, generation), b);
  db.guests.push(guest);
  saveDB(db);
  return Response.json(guest, { status: 201 });
}
