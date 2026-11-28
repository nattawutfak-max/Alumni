export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const email = String(searchParams.get('email') || '').trim().toLowerCase();
  const code = String(searchParams.get('code') || '').trim().toUpperCase();
  if (!email || !code) return Response.json({ error: 'Email and ticket code are required.' }, { status: 400 });

  const adminUrl = process.env.ADMIN_API_URL || 'http://localhost:3001';
  try {
    const response = await fetch(`${adminUrl}/api/guests`, { cache: 'no-store' });
    if (!response.ok) return Response.json({ error: 'Could not load admin records.' }, { status: response.status });
    const guests = await response.json();
    const guest = Array.isArray(guests) ? guests.find((item) =>
      String(item.email || '').trim().toLowerCase() === email &&
      String(item.code || '').trim().toUpperCase() === code
    ) : null;
    if (!guest) return Response.json({ error: 'Ticket record not found.' }, { status: 404 });
    return Response.json({
      id: guest.id, code: guest.code, name: guest.name, tokens: Number(guest.tokens) || 0,
      package: guest.package, paymentStatus: guest.paymentStatus,
      checkedIn: Boolean(guest.checkedIn), checkedInAt: guest.checkedInAt || null, email: guest.email,
    });
  } catch {
    return Response.json({ error: 'Admin service is unavailable.' }, { status: 503 });
  }
}

export async function POST(request) {
  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Invalid registration data' }, { status: 400 }); }

  const adminUrl = process.env.ADMIN_API_URL || 'http://localhost:3001';
  try {
    const response = await fetch(`${adminUrl}/api/guests`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), cache: 'no-store',
    });
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch {
    return Response.json({ error: 'Admin service is unavailable.' }, { status: 503 });
  }
}