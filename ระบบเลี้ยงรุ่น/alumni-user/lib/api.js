// จุดเชื่อม Backend จริงในอนาคต (Admin/Kiosk/Merchant ใช้ API กลางร่วมกัน)
// ไม่ส่งข้อมูลบัตรเครดิต ไม่สร้างใบเสร็จจริง และไม่ยืนยันการชำระเงินจริงจากฝั่งเว็บ
export const API_ENDPOINTS = Object.freeze({
  login:'/api/auth/login', registration:'/api/users/registration',
  packages:'/api/packages', orders:'/api/orders',
  createPayment:'/api/payments', verifyPayment:'/api/payments/:id/status',
  tickets:'/api/tickets', wallet:'/api/wallet',
});
export const DEMO_MODE = true;
