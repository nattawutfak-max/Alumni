import { readData, writeData } from '@/lib/db';

// DELETE /api/guests/:id ลบแขก
export async function DELETE(request, { params }) {
  const { id } = await params;
  const data = readData();
  const index = data.guests.findIndex((g) => g.id === id);

  if (index === -1) {
    return Response.json({ error: 'ไม่พบผู้ร่วมงาน' }, { status: 404 });
  }

  data.guests.splice(index, 1);
  writeData(data);
  return Response.json({ ok: true });
}
