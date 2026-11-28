import { readData, writeData, findGuest, addLog } from '@/lib/db';

// POST /api/spend
export async function POST(request) {
  const body = await request.json();
  const amount = Number(body.amount);
  const data = readData();
  const guest = findGuest(data, body.code);

  if (!guest) {
    return Response.json({ status: 'not_found', error: 'ไม่พบข้อมูล QR' }, { status: 404 });
  }

  if (!amount || amount <= 0) {
    return Response.json({ error: 'จำนวนโทเคนไม่ถูกต้อง' }, { status: 400 });
  }

  if (!guest.checkedIn) {
    return Response.json({ status: 'not_checked_in', error: 'ยังไม่ได้เช็กอินเข้างาน', guest: guest }, { status: 409 });
  }

  if (guest.tokens < amount) {
    return Response.json({ status: 'insufficient', error: 'โทเคนไม่พอ', guest: guest }, { status: 409 });
  }

  // หักโทเคน
  guest.tokens = guest.tokens - amount;
  addLog(data, 'spend', guest, { amount: amount });
  writeData(data);

  return Response.json({ status: 'success', amount: amount, guest: guest });
}
