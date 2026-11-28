// ฐานข้อมูลแบบไฟล์ JSON — ใช้ร่วมกันทุก API route
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
export const DEFAULT_TOKENS = 0;

// รูปแบบรหัส: ตัวอักษรหน้า + รุ่น + ลำดับในรุ่น 3 หลัก เช่น SPU63-001
// อยากเปลี่ยนตัวอักษรหน้า แก้ที่ CODE_PREFIX ได้เลย
export const CODE_PREFIX = 'SPU';
// รุ่นต่ำสุดที่ลงทะเบียนได้ (รหัสเริ่มที่ SPU63)
export const MIN_GENERATION = 45;

export function seed() {
  const names = [
    ['สมชาย ใจดี', 63], ['สมหญิง รักเรียน', 63], ['ประเสริฐ มั่นคง', 64],
    ['วิไลวรรณ ศรีสุข', 65], ['ธนพล แก้วมณี', 63],
  ];
  const db = { event: { name: 'งานเลี้ยงรุ่น โรงเรียนสงค์วิทยา' }, guests: [], logs: [] };
  for (const [name, generation] of names) {
    db.guests.push(newGuest(name, generation, DEFAULT_TOKENS, nextCode(db, generation)));
  }
  const dashboardGuests = [
    { name: 'กิตติพงษ์ ใจดี', email: 'kittipong@email.com', phone: '081-234-5678', package: 'VIP', status: 'ชำระแล้ว', date: '15 มี.ค. 2568' },
    { name: 'พิมพ์ชนก แสงทอง', email: 'pimchanok@email.com', phone: '089-345-6789', package: 'ทั่วไป', status: 'ชำระแล้ว', date: '15 มี.ค. 2568' },
    { name: 'ธนกร วัฒนกุล', email: 'thanakorn@email.com', phone: '086-456-7890', package: 'ทั่วไป', status: 'รอตรวจสอบ', date: '14 มี.ค. 2568' },
    { name: 'ณัฐชา สุขใจ', email: 'natcha@email.com', phone: '082-567-8901', package: 'VIP', status: 'ชำระแล้ว', date: '14 มี.ค. 2568' },
  ];
  for (const details of dashboardGuests) {
    const generation = 63;
    db.guests.push(newGuest(details.name, generation, DEFAULT_TOKENS, nextCode(db, generation), details));
  }
  return db;
}

export function newGuest(name, generation, tokens, code, details = {}) {
  return {
    id: crypto.randomUUID(), code, name, generation, tokens,
    orderId: String(details.orderId || ''),
    packagePrice: details.packagePrice == null ? null : Number(details.packagePrice),
    email: String(details.email || ''),
    phone: String(details.phone || ''),
    package: String(details.package || 'ทั่วไป'),
    paymentStatus: String(details.status || details.paymentStatus || 'รอตรวจสอบ'),
    date: String(details.date || new Date().toLocaleDateString('th-TH')),
    checkedIn: false, checkedInAt: null, createdAt: new Date().toISOString(),
  };
}

export function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const db = seed();
    saveDB(db);
    return db;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

export function saveDB(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE); // เขียนไฟล์ชั่วคราวก่อนแล้วค่อยทับ กันไฟล์เสีย
}

export function findGuest(db, code) {
  const c = String(code || '').trim().toUpperCase();
  return db.guests.find((g) => g.code.toUpperCase() === c);
}

// สร้างรหัสถัดไปของรุ่นนั้น เช่น รุ่น 63 มี SPU63-001, SPU63-002 แล้ว → ได้ SPU63-003
export function nextCode(db, generation) {
  const head = `${CODE_PREFIX}${generation}-`;
  const max = db.guests.reduce((m, g) => {
    if (!g.code.startsWith(head)) return m;
    const n = parseInt(g.code.slice(head.length), 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return head + String(max + 1).padStart(3, '0');
}

export function addLog(db, type, guest, extra = {}) {
  db.logs.unshift({
    id: crypto.randomUUID(),
    type,
    code: guest ? guest.code : extra.code,
    name: guest ? guest.name : null,
    at: new Date().toISOString(),
    ...extra,
  });
  db.logs = db.logs.slice(0, 1000);
}

// อ่าน body แบบ JSON อย่างปลอดภัย
export async function readJson(req) {
  try { return await req.json(); } catch { return {}; }
}
