export const dynamic = 'force-dynamic';

export async function GET() {
  const adminUrl = process.env.ADMIN_API_URL || 'http://localhost:3001';
  try {
    const response = await fetch(`${adminUrl}/api/packages`, { cache: 'no-store' });
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch {
    return Response.json({ error: 'เชื่อมต่อรายการแพ็กเกจไม่สำเร็จ' }, { status: 503 });
  }
}
