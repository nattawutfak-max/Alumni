// ตัวเปิดระบบทั้งหมดพร้อมกัน — รวม 3 เว็บไว้ในพอร์ทัลเดียว (http://localhost:3000)
// ไม่แก้ไขไฟล์ใด ๆ ในโปรเจกต์ย่อย แค่สั่งรันแต่ละตัวบนพอร์ตของตัวเอง
//   3000 = พอร์ทัล (หน้าเมนูรวม)
//   3001 = ระบบแอดมิน (alumni-admin)
//   3002 = ระบบ KIOSK เช็กอิน (ระบบบริหารการงานเลี้ยงรุ่น 1)
//   3003 = เว็บผู้ใช้ (alumni-user)
// แอดมินกับ KIOSK ใช้ข้อมูลแขกชุดเดียวกัน: alumni-admin/data/db.json
// วิธีใช้: node start-all.js   (หรือ npm start)
// ถ้าพอร์ตเดิมถูกใช้อยู่ เปลี่ยนได้ เช่น (PowerShell)
//   $env:PORT=4000; $env:ADMIN_PORT=4001; $env:KIOSK_PORT=4002; $env:USER_PORT=4003; node start-all.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const ROOT = __dirname;
const PORTAL_PORT = Number(process.env.PORT) || 3000;

const NEXT_APPS = [
  { name: 'admin', dir: path.join(ROOT, 'alumni-admin'), port: Number(process.env.ADMIN_PORT) || 3001 },
  { name: 'kiosk', dir: path.join(ROOT, 'ระบบบริหารการงานเลี้ยงรุ่น 1'), port: Number(process.env.KIOSK_PORT) || 3002 },
  { name: 'user', dir: path.join(ROOT, 'alumni-user'), port: Number(process.env.USER_PORT) || 3003 },
];

const STATIC_ROUTES = [
  { prefix: '/', dir: path.join(ROOT, 'portal') },
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.ico': 'image/x-icon', '.webp': 'image/webp',
};

const isWin = process.platform === 'win32';
const npm = isWin ? 'npm.cmd' : 'npm';
const children = [];

// ติดตั้ง dependency อัตโนมัติถ้ายังไม่ครบ
function ensureDeps(app) {
  const ok = ['next', 'react', 'react-dom'].every((m) =>
    fs.existsSync(path.join(app.dir, 'node_modules', m, 'package.json')));
  if (ok) return;
  console.log(`[${app.name}] กำลังติดตั้ง dependency (npm install) ...`);
  const r = spawnSync(npm, ['install'], { cwd: app.dir, stdio: 'inherit', shell: isWin });
  if (r.status !== 0) console.error(`[${app.name}] npm install ล้มเหลว`);
}

function startNext(app) {
  const env = { ...process.env };
  if (app.name === 'user') env.ADMIN_API_URL = `http://127.0.0.1:${NEXT_APPS.find((item) => item.name === 'admin').port}`;
  const child = spawn(npm, ['run', 'dev', '--', '-p', String(app.port)], {
    cwd: app.dir, shell: isWin, env,
  });
  const tag = `[${app.name}]`;
  child.stdout.on('data', (d) => process.stdout.write(prefix(tag, d)));
  child.stderr.on('data', (d) => process.stderr.write(prefix(tag, d)));
  child.on('exit', (code) => console.log(`${tag} หยุดทำงาน (code ${code})`));
  children.push(child);
}

function prefix(tag, data) {
  return String(data).split(/\r?\n/).filter(Boolean).map((l) => `${tag} ${l}\n`).join('');
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/config.json') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(Object.fromEntries(NEXT_APPS.map((a) => [a.name, a.port]))));
  }
  const route = STATIC_ROUTES.find((r) => urlPath.startsWith(r.prefix));
  let rel = urlPath.slice(route.prefix.length);
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(route.dir, rel));
  if (!file.startsWith(route.dir)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('ไม่พบไฟล์'); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(buf);
  });
}

// ใช้ข้อมูลชุดเดียวกัน: ให้โฟลเดอร์ data ของ KIOSK ชี้ไปที่ data ของแอดมิน
// (ทั้งสองระบบอ่าน/เขียน data/db.json รูปแบบเดียวกัน จึงไม่ต้องแก้โค้ด)
// ข้อมูลเดิมของ KIOSK ถูกย้ายไปเก็บไว้ที่ data.backup-<เวลา> ก่อนเสมอ
function linkSharedData() {
  const shared = path.join(NEXT_APPS[0].dir, 'data');
  const kioskData = path.join(NEXT_APPS[1].dir, 'data');
  fs.mkdirSync(shared, { recursive: true });
  try {
    if (fs.realpathSync(kioskData) === fs.realpathSync(shared)) return; // เชื่อมไว้แล้ว
  } catch {}
  if (fs.existsSync(kioskData)) {
    const backup = `${kioskData}.backup-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    fs.renameSync(kioskData, backup);
    console.log(`[shared-data] สำรองข้อมูล KIOSK เดิมไว้ที่ ${path.basename(backup)}`);
  }
  fs.symlinkSync(shared, kioskData, isWin ? 'junction' : 'dir');
  console.log('[shared-data] KIOSK ใช้ข้อมูลเดียวกับแอดมินแล้ว (alumni-admin/data/db.json)');
}

// ติดตั้ง dependency ให้ครบก่อน แล้วค่อยเปิดเซิร์ฟเวอร์
NEXT_APPS.forEach(ensureDeps);
linkSharedData();

const server = http.createServer(serveStatic);
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`\nพอร์ต ${PORTAL_PORT} ถูกใช้งานอยู่ — ปิดโปรแกรมที่ใช้พอร์ตนั้นก่อน หรือเปลี่ยนพอร์ต (ดูวิธีที่หัวไฟล์ start-all.js)\n`);
    return shutdown();
  }
  throw e;
});
server.listen(PORTAL_PORT, () => {
  NEXT_APPS.forEach(startNext);
  console.log(`\n  พอร์ทัลระบบงานเลี้ยงรุ่น:  http://localhost:${PORTAL_PORT}`);
  NEXT_APPS.forEach((a) => console.log(`  - ${a.name}: http://localhost:${a.port}`));
  console.log('  กด Ctrl+C เพื่อปิดทุกระบบ\n');
});

function shutdown() {
  for (const c of children) {
    if (isWin) spawnSync('taskkill', ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
    else c.kill('SIGTERM');
  }
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
