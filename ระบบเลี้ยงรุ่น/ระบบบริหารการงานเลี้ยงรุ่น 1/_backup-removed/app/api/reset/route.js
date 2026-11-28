import { writeData, sampleData } from '@/lib/db';

// POST /api/reset ล้างรายชื่อและประวัติทั้งหมด
export async function POST() {
  writeData(sampleData());
  return Response.json({ ok: true });
}
