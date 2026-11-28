import { readData, writeData, createGuest, createCode, DEFAULT_TOKENS, MIN_GENERATION } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/guests ดูรายชื่อทั้งหมด
export async function GET() {
  const data = readData();
  return Response.json(data.guests);
}

// POST /api/guests เพิ่มแขกใหม่
export async function POST(request) {
  const body = await request.json();
  const name = String(body.name || '').trim();
  const generation = Number(body.generation);

  if (!name) {
    return Response.json({ error: 'กรุณากรอกชื่อ' }, { status: 400 });
  }
  if (!generation) {
    return Response.json({ error: 'กรุณากรอกรุ่น' }, { status: 400 });
  }
  if (generation < MIN_GENERATION) {
    return Response.json({ error: 'รุ่นต้องไม่ต่ำกว่า ' + MIN_GENERATION }, { status: 400 });
  }

  const data = readData();
  const code = createCode(data, generation);
  const guest = createGuest(name, generation, DEFAULT_TOKENS, code);
  data.guests.push(guest);
  writeData(data);

  return Response.json(guest, { status: 201 });
}
