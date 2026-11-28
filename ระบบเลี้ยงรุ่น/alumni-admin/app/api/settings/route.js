import { loadDB, saveDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = loadDB();
  return Response.json(db.settings || {
    eventName: db.event?.name || '', eventDate: db.event?.date || '',
    venue: db.event?.venue || '', adminName: '',
  });
}

export async function POST(request) {
  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Invalid settings.' }, { status: 400 }); }
  const settings = {
    eventName: String(body.eventName || '').trim(), eventDate: String(body.eventDate || '').trim(),
    venue: String(body.venue || '').trim(), adminName: String(body.adminName || '').trim(),
  };
  const db = loadDB();
  db.settings = settings;
  db.event = { ...(db.event || {}), name: settings.eventName, date: settings.eventDate, venue: settings.venue };
  saveDB(db);
  return Response.json(settings);
}