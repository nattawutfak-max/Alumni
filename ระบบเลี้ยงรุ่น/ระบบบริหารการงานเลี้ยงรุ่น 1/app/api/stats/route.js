import { readData } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/stats ตัวเลขสรุป
export async function GET() {
  const data = readData();

  let checkedIn = 0;
  for (const g of data.guests) {
    if (g.checkedIn) checkedIn++;
  }

  let tokensSpent = 0;
  for (const log of data.logs) {
    if (log.type === 'spend') tokensSpent += log.amount;
  }

  return Response.json({
    event: data.event,
    total: data.guests.length,
    checkedIn: checkedIn,
    tokensSpent: tokensSpent,
  });
}
