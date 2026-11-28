import { loadDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/logs — ประวัติล่าสุด 100 รายการ
export async function GET() {
  return Response.json(loadDB().logs.slice(0, 100));
}
