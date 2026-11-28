import { loadDB, saveDB, readJson, addLog } from '@/lib/db';

export async function PUT(req, { params }) {
  const { id } = await params;
  const db = loadDB();
  const guest = db.guests.find((item) => item.id === id);
  if (!guest) return Response.json({ error: 'ไม่พบผู้ร่วมงาน' }, { status: 404 });
  const body = await readJson(req);
  const name = String(body.name ?? guest.name).trim();
  const email = String(body.email ?? guest.email ?? '').trim();
  const generation = Number.parseInt(body.generation ?? guest.generation, 10);
  const tokens = Number.parseInt(body.tokens ?? guest.tokens, 10);
  if (!name) return Response.json({ error: 'กรุณากรอกชื่อ' }, { status: 400 });
  if (email && db.guests.some((item) => item.id !== id && String(item.email || '').trim().toLowerCase() === email.toLowerCase())) {
    return Response.json({ error: 'อีเมลนี้มีอยู่ในรายการแล้ว' }, { status: 409 });
  }
  if (!Number.isFinite(generation) || generation < 45) return Response.json({ error: 'กรุณาระบุรุ่นตั้งแต่ 45 ขึ้นไป' }, { status: 400 });
  if (!Number.isFinite(tokens) || tokens < 0) return Response.json({ error: 'จำนวนโทเคนไม่ถูกต้อง' }, { status: 400 });
  Object.assign(guest, {
    name,
    generation,
    tokens,
    email,
    phone: String(body.phone ?? guest.phone ?? '').trim(),
    package: String(body.package ?? guest.package ?? 'ทั่วไป').trim(),
    paymentStatus: String(body.status ?? body.paymentStatus ?? guest.paymentStatus ?? 'รอตรวจสอบ'),
    date: String(body.date ?? guest.date ?? ''),
  });
  addLog(db, 'update', guest);
  saveDB(db);
  return Response.json(guest);
}

// DELETE /api/guests/:id — ลบผู้ร่วมงาน
export async function DELETE(req, { params }) {
  const { id } = await params;
  const db = loadDB();
  const i = db.guests.findIndex((g) => g.id === id);
  if (i < 0) return Response.json({ error: 'ไม่พบผู้ร่วมงาน' }, { status: 404 });
  db.guests.splice(i, 1);
  saveDB(db);
  return Response.json({ ok: true });
}
