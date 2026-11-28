import { loadDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/stats — สรุปตัวเลขภาพรวม
export async function GET() {
  const db = loadDB();
  const total = db.guests.length;
  const checkedIn = db.guests.filter((g) => g.checkedIn).length;
  const tokensSpent = db.logs.filter((l) => l.type === 'spend').reduce((s, l) => s + l.amount, 0);
  return Response.json({ event: db.event, total, checkedIn, tokensSpent });
}
