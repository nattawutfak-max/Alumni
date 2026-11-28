import { saveDB, seed } from '@/lib/db';

// POST /api/reset — ล้างข้อมูลกลับเป็นข้อมูลตัวอย่าง
export async function POST() {
  saveDB(seed());
  return Response.json({ ok: true });
}
