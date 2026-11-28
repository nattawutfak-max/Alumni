import { readData, writeData, findGuest, addLog } from '@/lib/db';

// POST /api/topup เติมโทเคน
export async function POST(request) {
  const body = await request.json();
  const amount = Number(body.amount);
  const data = readData();
  const guest = findGuest(data, body.code);

  if (!guest) {
    return Response.json({ status: 'not_found', error: 'ไม่พบรหัสนี้' }, { status: 404 });
  }

  if (!amount || amount <= 0) {
    return Response.json({ error: 'จำนวนโทเคนไม่ถูกต้อง' }, { status: 400 });
  }

  // เพิ่มโทเคน
  guest.tokens = guest.tokens + amount;
  addLog(data, 'topup', guest, { amount: amount });
  writeData(data);

  return Response.json({ status: 'success', amount: amount, guest: guest });
}
