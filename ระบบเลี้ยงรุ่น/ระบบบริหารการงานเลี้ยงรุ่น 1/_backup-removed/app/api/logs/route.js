import { readData } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/logs ประวัติ 100 รายการล่าสุด
export async function GET() {
  const data = readData();
  return Response.json(data.logs.slice(0, 100));
}
