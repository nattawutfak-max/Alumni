export const dynamic = 'force-dynamic';

export async function GET() {
  const adminUrl = process.env.ADMIN_API_URL || 'http://localhost:3001';
  try {
    const response = await fetch(`${adminUrl}/api/settings`, { cache: 'no-store' });
    const settings = await response.json();
    return Response.json(settings, { status: response.status });
  } catch {
    return Response.json({ error: 'Admin settings are unavailable.' }, { status: 503 });
  }
}