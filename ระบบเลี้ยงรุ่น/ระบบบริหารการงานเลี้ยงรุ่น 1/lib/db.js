import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

export const CODE_PREFIX = 'SPU';
export const MIN_GENERATION = 63;
export const DEFAULT_TOKENS = 0; // ทุกคนเริ่มที่ 0 แล้วค่อยเติมที่หน้าแอดมิน

// ข้อมูลเริ่มต้น ไม่มีรายชื่อ ให้แอดมินเพิ่มเอง
export function sampleData() {
  return {
    event: { name: 'งานเลี้ยงรุ่น' },
    guests: [],
    logs: [],
  };
}

// อ่านข้อมูลจากไฟล์
export function readData() {
  if (!fs.existsSync(DB_PATH)) {
    const data = sampleData();
    writeData(data);
    return data;
  }
  const text = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(text);
}

// บันทึกข้อมูลลงไฟล์
export function writeData(data) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export function createGuest(name, generation, tokens, code) {
  return {
    id: crypto.randomUUID(),
    code: code,
    name: name,
    generation: generation,
    tokens: tokens,
    checkedIn: false,
    checkedInAt: null,
    createdAt: new Date().toISOString(),
  };
}

// สร้างรหัสใหม่ เช่น รุ่น 63 มีถึง SPU63-002 แล้ว จะได้ SPU63-003
export function createCode(data, generation) {
  const start = CODE_PREFIX + generation + '-';
  let max = 0;

  for (const g of data.guests) {
    if (g.code.startsWith(start)) {
      const num = Number(g.code.replace(start, ''));
      if (num > max) max = num;
    }
  }

  const next = String(max + 1).padStart(3, '0');
  return start + next;
}

// หาแขกจากรหัส (ไม่สนตัวพิมพ์เล็ก/ใหญ่)
export function findGuest(data, code) {
  const search = String(code || '').trim().toUpperCase();
  return data.guests.find((g) => g.code.toUpperCase() === search);
}

// เก็บประวัติการสแกน
export function addLog(data, type, guest, extra = {}) {
  data.logs.unshift({
    id: crypto.randomUUID(),
    type: type,
    code: guest ? guest.code : extra.code,
    name: guest ? guest.name : null,
    at: new Date().toISOString(),
    ...extra,
  });

  // เก็บแค่ 1000 รายการล่าสุด
  if (data.logs.length > 1000) {
    data.logs = data.logs.slice(0, 1000);
  }
}
