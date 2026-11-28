const fs = require("node:fs");
const path = require("node:path");

const out = path.join(__dirname, "figma-pages");
fs.mkdirSync(out, { recursive: true });

const pages = [
  { id: "dashboard", title: "แดชบอร์ด", subtitle: "ภาพรวมการจัดการงานเลี้ยงรุ่น", content: dashboard() },
  { id: "participants", title: "ผู้เข้าร่วมงาน", subtitle: "จัดการข้อมูลผู้ลงทะเบียนและสถานะการชำระเงิน", content: tablePage("รายชื่อผู้เข้าร่วม", ["ชื่อ-นามสกุล", "อีเมล", "เบอร์โทรศัพท์", "รุ่น", "แพ็กเกจ", "โทเคน", "สถานะ"], ["กิตติพงษ์ ใจดี", "kittipong@email.com", "081-234-5678", "63", "VIP", "150", "ชำระแล้ว"]) },
  { id: "packages", title: "บัตรและแพ็กเกจ", subtitle: "จัดการราคา จำนวนบัตร และรายละเอียดแพ็กเกจ", content: tablePage("แพ็กเกจทั้งหมด", ["ชื่อแพ็กเกจ", "ราคา", "จำนวนทั้งหมด", "จำหน่ายแล้ว", "รายละเอียด"], ["บัตรทั่วไป", "1,200 บาท", "400", "224", "เข้างานและรับประทานอาหาร"]) },
  { id: "shirts", title: "เสื้อที่ระลึก", subtitle: "จัดการรายการสินค้า ไซซ์ ราคา และสต็อก", content: tablePage("รายการเสื้อ", ["สินค้า", "ไซซ์", "ราคา", "คงเหลือ", "สถานะ"], ["เสื้อรุ่นสีกรมท่า", "M", "450 บาท", "35", "พร้อมจำหน่าย"]) },
  { id: "topup", title: "จัดการผู้ใช้และโทเคน", subtitle: "เติมหรือหักโทเคน พร้อมค้นหาและส่งออกรายชื่อผู้ใช้", content: topup() },
  { id: "settings", title: "ตั้งค่าระบบ", subtitle: "ปรับรายละเอียดงานและชื่อผู้ดูแลระบบ", content: settings() },
  { id: "help", title: "ช่วยเหลือ", subtitle: "คู่มือและข้อมูลการใช้งานระบบ", content: help() },
];

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
function text(x, y, value, size = 13, color = "#344b6c", weight = 400) {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}">${esc(value)}</text>`;
}
function rect(x, y, w, h, fill = "#fff", stroke = "#e8eef7", r = 13) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
}
function chrome(page, body) {
  const items = [
    ["dashboard", "แดชบอร์ด"], ["participants", "ผู้เข้าร่วมงาน"], ["packages", "บัตรและแพ็กเกจ"],
    ["shirts", "เสื้อที่ระลึก"], ["topup", "จัดการผู้ใช้"], ["reports", "รายงาน"],
    ["settings", "ตั้งค่าระบบ"], ["help", "ช่วยเหลือ"],
  ];
  const nav = items.map(([id, label], i) => {
    const y = 139 + i * 47;
    const active = id === page.id;
    return `${active ? `<rect x="16" y="${y}" width="218" height="42" rx="9" fill="#f1f6ff"/>` : ""}${text(34, y + 26, icon(i), 15, active ? "#347fe3" : "#8b9bb0", 600)}${text(59, y + 26, label, 12, active ? "#3476cf" : "#71829b", active ? 600 : 400)}`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1000" viewBox="0 0 1440 1000">
  <defs><filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="11" flood-color="#254d7d" flood-opacity=".06"/></filter><style>text{font-family:Prompt,Sarabun,Arial,sans-serif}</style></defs>
  <rect width="1440" height="1000" fill="#f5f8fc"/><rect width="250" height="1000" fill="#fff"/><path d="M249 0v1000" stroke="#e8eef7"/>
  <rect x="28" y="27" width="43" height="43" rx="13" fill="#347fe3"/><path d="M39 47l10-7 11 7v12H39zM36 47l13-10 14 10M45 53h8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  ${text(83, 46, "Alumni Reunion", 16, "#263e66", 700)}${text(83, 65, "ระบบจัดการงานเลี้ยงรุ่น", 10, "#91a0b6")}${text(28, 118, "เมนูหลัก", 10, "#91a0b6")}${nav}
  ${rect(18, 886, 214, 85, "#f7f9fd", "#f7f9fd")}${text(34, 915, "Alumni Reunion", 12, "#344b6c", 600)}${text(34, 938, "ระบบพร้อมใช้งาน", 10, "#91a0b6")}
  <rect x="250" width="1190" height="74" fill="#fff"/><path d="M250 73.5h1190" stroke="#e8eef7"/>${text(284, 44, "หน้าหลัก   /   " + page.title, 12, "#71829b")}
  <rect x="1083" y="19" width="208" height="36" rx="9" fill="#f7f9fc" stroke="#e6edf6"/>${text(1100, 41, "⌕   ค้นหา...", 11, "#9aa9bd")}
  <circle cx="1325" cy="37" r="16" fill="#e8f1ff"/>${text(1321, 41, "A", 11, "#3975c9", 700)}${text(1350, 35, "ผู้ดูแลระบบ", 11, "#344b6c", 600)}${text(1350, 50, "Administrator", 9, "#91a0b6")}
  <circle cx="277" cy="117" r="3" fill="#4385d7"/>${text(286, 121, "ระบบจัดการงาน", 10, "#4385d7", 700)}${text(286, 159, page.title, 28, "#263e66", 700)}${text(286, 185, page.subtitle, 12, "#91a0b6")}
  ${body}${text(286, 957, "Alumni Reunion Management System", 10, "#a1aec0")}</svg>`;
}
function icon(i) { return ["◉", "♙", "▣", "◇", "◉", "▤", "⚙", "?"][i]; }
function dashboard() {
  let s = rect(286, 214, 1104, 162, "#eaf3ff", "#eaf3ff", 16) + text(316, 254, "กิจกรรมที่กำลังจะมาถึง", 11, "#4385d7", 600) + text(316, 294, "งานเลี้ยงรุ่น โรงเรียนสงคว์วิทยา", 24, "#263e66", 700) + text(316, 329, "กลับมาพบกันอีกครั้ง เติมเต็มความทรงจำที่ดี", 12, "#71829b") + text(316, 355, "15 มีนาคม 2570", 11, "#4385d7", 600);
  const cards = [["ผู้ลงทะเบียน", "128", "คน", "#eaf3ff"], ["ยอดขายบัตร", "174,400", "บาท", "#fff0f3"], ["รายการเสื้อ", "3", "รายการ", "#f0edff"], ["โทเคนคงเหลือ", "930", "โทเคน", "#fff4e5"]];
  cards.forEach((c, i) => { const x = 286 + i * 280; s += rect(x, 397, 264, 110) + `<rect x="${x + 18}" y="415" width="40" height="40" rx="12" fill="${c[3]}"/>` + text(x + 72, 432, c[0], 11, "#91a0b6") + text(x + 72, 465, c[1] + " " + c[2], 23, "#263e66", 700); });
  s += rect(286, 532, 1104, 335) + text(312, 572, "ผู้ลงทะเบียนล่าสุด", 15, "#30496e", 700) + text(1290, 572, "ดูทั้งหมด  ↗", 11, "#4385d7", 600);
  s += tableHeader(312, 616, ["ชื่อผู้เข้าร่วม", "แพ็กเกจ", "วันที่ลงทะเบียน", "สถานะ"]);
  s += tableRow(312, 661, ["กิตติพงษ์ ใจดี", "VIP", "15 มี.ค. 2568", "ชำระแล้ว"]) + tableRow(312, 713, ["พิมพ์ชนก แสงทอง", "ทั่วไป", "15 มี.ค. 2568", "ชำระแล้ว"]) + tableRow(312, 765, ["ธนกร วัฒนกุล", "ทั่วไป", "14 มี.ค. 2568", "รอตรวจสอบ"]);
  return s;
}
function tableHeader(x, y, labels) {
  const widths = [300, 210, 250, 170, 180, 130, 150];
  let s = `<rect x="${x}" y="${y - 27}" width="1048" height="40" rx="7" fill="#f8faff"/>`;
  let dx = 14;
  labels.forEach((v, i) => { s += text(x + dx, y, v, 10, "#98a6b9", 600); dx += widths[i] || 140; });
  return s;
}
function tableRow(x, y, cells) {
  let s = `<path d="M${x} ${y + 14}h1048" stroke="#f0f3f8"/>`;
  const widths = [300, 210, 250, 170, 180, 130, 150];
  let dx = 14;
  cells.forEach((v, i) => { s += text(x + dx, y, v, 11, i === cells.length - 1 ? "#27a574" : "#70819a", i === 0 ? 600 : 400); dx += widths[i] || 140; });
  return s;
}
function tablePage(title, headers, row) {
  let s = rect(286, 214, 1104, 86) + text(310, 248, title, 14, "#30496e", 700) + text(310, 273, "ค้นหารายการในหน้านี้", 10, "#91a0b6");
  s += `<rect x="980" y="236" width="188" height="39" rx="8" fill="#fbfcff" stroke="#e1e9f4"/>` + text(997, 261, "⌕  ค้นหา...", 11, "#9aa9bd");
  s += `<rect x="1180" y="236" width="104" height="39" rx="8" fill="#fff" stroke="#dfe8f4"/>` + text(1196, 261, "ส่งออก CSV", 10, "#587195", 500);
  s += `<rect x="1294" y="236" width="76" height="39" rx="8" fill="#347fe3"/>` + text(1307, 261, "+ เพิ่ม", 10, "#fff", 600);
  s += rect(286, 322, 1104, 440) + tableHeader(308, 371, headers) + tableRow(308, 423, row) + tableRow(308, 475, row.map((v, i) => i === 0 ? "พิมพ์ชนก แสงทอง" : v));
  s += text(310, 734, "แสดง 2 รายการ", 10, "#91a0b6");
  return s;
}
function topup() {
  let s = rect(286, 214, 520, 560) + rect(830, 214, 560, 560);
  s += `<circle cx="322" cy="253" r="22" fill="#fff1dc"/>${text(314, 259, "◉", 19, "#d48b24", 700)}${text(358, 250, "เติมหรือหักโทเคน", 15, "#30496e", 700)}${text(358, 272, "เลือกผู้ใช้และจำนวนโทเคน", 10, "#91a0b6")}`;
  s += `<rect x="310" y="296" width="470" height="40" rx="9" fill="#f7f9fc" stroke="#e6edf6"/><rect x="314" y="300" width="230" height="32" rx="7" fill="#fff"/>${text(382, 321, "เติมโทเคน", 11, "#3476cf", 600)}${text(612, 321, "หักโทเคน", 11, "#8191a8")}`;
  s += text(310, 371, "ค้นหาผู้ใช้", 10, "#526987", 600) + `<rect x="310" y="382" width="470" height="40" rx="8" fill="#fff" stroke="#e1e9f4"/>${text(326, 407, "ชื่อ อีเมล หรือรหัสสมาชิก", 10, "#9aa9bd")}`;
  s += text(310, 455, "เลือกผู้ใช้", 10, "#526987", 600) + `<rect x="310" y="466" width="470" height="40" rx="8" fill="#fff" stroke="#e1e9f4"/>${text(326, 491, "กิตติพงษ์ ใจดี  ·  SPU63-001", 10, "#344b6c")}`;
  s += `<rect x="310" y="522" width="470" height="54" rx="9" fill="#f6f9fe"/>${text(326, 545, "ยอดปัจจุบัน", 10, "#8494aa")}${text(670, 555, "150 โทเคน", 15, "#30496e", 700)}`;
  s += text(310, 608, "จำนวนโทเคนที่ต้องการเพิ่ม", 10, "#526987", 600) + `<rect x="310" y="619" width="470" height="40" rx="8" fill="#fff" stroke="#e1e9f4"/>${text(326, 644, "50", 11, "#344b6c")}`;
  s += `<rect x="310" y="699" width="470" height="42" rx="9" fill="#347fe3"/>${text(451, 725, "ยืนยันการเติมโทเคน", 11, "#fff", 600)}`;
  s += text(858, 253, "รายชื่อผู้ใช้", 15, "#30496e", 700) + text(858, 275, "128 บัญชี", 10, "#91a0b6") + `<rect x="858" y="296" width="504" height="40" rx="8" fill="#fff" stroke="#e1e9f4"/>${text(876, 321, "⌕  ค้นหาผู้ใช้", 10, "#9aa9bd")}`;
  ["กิตติพงษ์ ใจดี", "พิมพ์ชนก แสงทอง", "ธนกร วัฒนกุล", "ณัฐชา สุขใจ", "สมชาย ใจดี"].forEach((name, i) => {
    const y = 362 + i * 68; s += `<circle cx="882" cy="${y + 12}" r="17" fill="#e8f1ff"/>${text(876, y + 16, name.slice(0, 1), 11, "#3975c9", 700)}${text(912, y + 8, name, 11, "#344b6c", 600)}${text(912, y + 27, `SPU63-00${i + 1}  ·  เช็กอินแล้ว`, 9, "#218d67")}${text(1290, y + 14, `${150 - i * 10} โทเคน`, 10, "#344b6c", 600)}<path d="M858 ${y + 43}h504" stroke="#edf1f7"/>`;
  });
  return s;
}
function settings() {
  let s = rect(286, 214, 720, 550) + text(318, 254, "ข้อมูลงาน", 15, "#30496e", 700) + text(318, 279, "รายละเอียดที่แสดงในระบบ", 10, "#91a0b6");
  [["ชื่องาน", "งานเลี้ยงรุ่น โรงเรียนสงคว์วิทยา"], ["วันที่จัดงาน", "15 มีนาคม 2570"], ["ชื่อผู้ดูแลระบบ", "ผู้ดูแลระบบ"]].forEach((v, i) => {
    const y = 325 + i * 94; s += text(318, y, v[0], 10, "#526987", 600) + `<rect x="318" y="${y + 12}" width="654" height="42" rx="8" fill="#fff" stroke="#e1e9f4"/>${text(334, y + 38, v[1], 11, "#344b6c")}`;
  });
  s += `<rect x="318" y="632" width="120" height="42" rx="9" fill="#347fe3"/>${text(348, 658, "บันทึก", 11, "#fff", 600)}`;
  return s;
}
function help() {
  const cards = [
    ["จัดการผู้เข้าร่วม", "เพิ่ม แก้ไข และค้นหาข้อมูลผู้เข้าร่วมงาน", "#eaf3ff", "#4385d7"],
    ["จัดการโทเคนผู้ใช้", "เติมหรือหักโทเคน พร้อมตรวจสถานะเช็กอิน", "#fff4e5", "#d69b39"],
    ["ส่งออกรายงาน", "ดาวน์โหลดข้อมูลผู้เข้าร่วมและสินค้าเป็น CSV", "#f0edff", "#8172ed"],
    ["ตั้งค่าระบบ", "แก้ไขชื่องาน วันที่ และชื่อผู้ดูแล", "#fff0f3", "#e87898"],
  ];
  return cards.map((c, i) => {
    const x = 286 + (i % 2) * 560, y = 214 + Math.floor(i / 2) * 174;
    return `${rect(x, y, 536, 148)}<circle cx="${x + 44}" cy="${y + 47}" r="22" fill="${c[2]}"/>${text(x + 38, y + 53, "?", 17, c[3], 700)}${text(x + 80, y + 45, c[0], 14, "#30496e", 700)}${text(x + 80, y + 73, c[1], 10, "#8797ad")}${text(x + 80, y + 112, "ดูวิธีใช้งาน  →", 10, c[3], 600)}`;
  }).join("");
}

for (const page of pages) {
  fs.writeFileSync(path.join(out, `${page.id}-page.svg`), chrome(page, page.content), "utf8");
}
