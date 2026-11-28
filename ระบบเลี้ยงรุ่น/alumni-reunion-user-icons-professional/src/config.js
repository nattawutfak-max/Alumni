// ปรับเฉพาะข้อมูลกิจกรรมที่นี่ เมื่อมีข้อมูลจริงจากผู้จัด
export const EVENT = {
  title: 'Alumni Reunion 2026',
  dateLabel: 'วันเสาร์ที่ 15 มีนาคม 2569',
  venue: 'หอประชุมใหญ่ มหาวิทยาลัยตัวอย่าง',
  year: 2026,
  paymentFee: 15, // ค่าธรรมเนียม "ตัวอย่าง" เท่านั้น
  shirtPrice: 350,
};

// ทุกแพ็กเกจเข้างานได้วันเดียว ข้อมูลราคา/Token ใช้ตามโจทย์ก่อนหน้า
export const PACKAGES = [
  { id:'standard', name:'Standard', price:500, tokens:0, icon:'▣', benefits:['บัตรเข้าร่วมงาน 1 วัน','กิจกรรมภายในงาน'], theme:'standard' },
  { id:'plus', name:'Plus', price:900, tokens:100, icon:'☆', benefits:['บัตรเข้าร่วมงาน 1 วัน','กิจกรรมภายในงาน','คูปองอาหาร 100 Token'], theme:'plus' },
  { id:'premium', name:'Premium', price:1500, tokens:300, icon:'♛', benefits:['บัตรเข้าร่วมงาน 1 วัน','กิจกรรมภายในงาน','คูปองอาหาร 300 Token','สิทธิ์เสื้อรุ่น (ตามเงื่อนไขงาน)'], theme:'premium' },
];
export const SHIRT_SIZES = ['S','M','L','XL','2XL'];
export const money = value => '฿'+ Number(value || 0).toLocaleString('th-TH');
