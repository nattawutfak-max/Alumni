import { readData, writeData, findGuest, addLog } from '@/lib/db';

// POST /api/checkin
export async function POST(request) {
  const body = await request.json();
  const data = readData();
  const guest = findGuest(data, body.code);

  // ไม่มีรหัสนี้ในระบบ
  if (!guest) {
    addLog(data, 'invalid', null, { code: String(body.code).slice(0, 50) });
    writeData(data);
    return Response.json({ status: 'not_found', error: 'ไม่พบข้อมูล QR' }, { status: 404 });
  }

  // เคยเช็กอินไปแล้ว
  if (guest.checkedIn) {
    return Response.json({ status: 'already', guest: guest });
  }

  // เช็กอินสำเร็จ
  guest.checkedIn = true;
  guest.checkedInAt = new Date().toISOString();
  addLog(data, 'checkin', guest);
  writeData(data);

  return Response.json({ status: 'success', guest: guest });
}
