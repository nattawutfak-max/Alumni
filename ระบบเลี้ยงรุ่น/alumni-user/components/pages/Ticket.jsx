import { EVENT } from '@/lib/config';
import { Icon, GoButton, NBSP } from '../ui';

// หน้าบัตรของฉัน / QR Pass
export default function Ticket({ app }) {
  const t = app.state.ticket;

  if (!t) {
    return (
      <div className="page-container empty-page">
        <h1>บัตรของฉัน</h1>
        <p>ยังไม่มีบัตรในระบบทดลอง กรุณาชำระเงินแบบจำลองให้สำเร็จก่อน</p>
        <GoButton to="packages" go={app.go} className="btn-primary">เลือกแพ็กเกจเข้าร่วมงาน →</GoButton>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <div className="eyebrow">บัตรเข้างานแบบดิจิทัล</div>
        <h1>บัตรของฉัน / QR Pass</h1>
        <p>ใช้สำหรับสาธิตขั้นตอนรับบัตรและการแสดงข้อมูลผู้เข้าร่วมงาน</p>
      </div>

      <div className="ticket-layout">
        <div className="profile-sidebar">
          <div className="avatar"><Icon name="user" /></div>
          <b>{t.name}</b>
          <span>สมาชิกศิษย์เก่า</span>
          <button className="side-link active" onClick={() => app.go('ticket')}><Icon name="ticket" /> บัตรของฉัน</button>
          <button className="side-link" onClick={() => app.go('wallet')}><Icon name="wallet" /> กระเป๋า Token</button>
          <button className="side-link" onClick={() => app.go('home')}><Icon name="home" /> หน้าแรก</button>
        </div>

        <div className="digital-ticket">
          <div className="ticket-top">✦ {NBSP} Alumni<br /><b>Reunion 2026</b></div>
          <div className="ticket-main">
            <span className="demo-pill">QR สำหรับเช็กอิน</span>
            <img src={`/api/shared/qr/${encodeURIComponent(t.ticketId)}`} alt={`QR เช็กอิน ${t.ticketId}`} />
            <div className="ticket-name">{t.name}</div>
            <div className="ticket-facts">
              <div><small>แพ็กเกจ</small><b>{t.packageName}</b></div>
              <div><small>เลขบัตร</small><b>{t.ticketId}</b></div>
              <div><small>วันเข้าร่วมงาน</small><b>เข้างานได้ 1 วัน</b></div>
              <div><small>สถานที่</small><b>{app.state.eventSettings?.venue || EVENT.venue}</b></div>
            </div>
          </div>
          <div className="ticket-notice">แสดง QR นี้ที่จุด KIOSK เพื่อเช็กอินเข้างาน</div>
        </div>

        <div className="wallet-snippet">
          <div className="wallet-icon"><Icon name="coins" /></div>
          <h2>กระเป๋า Token</h2>
          <p>Token ที่ได้รับจากแพ็กเกจ</p>
          <strong>{t.tokens.toLocaleString()} <small>Token</small></strong>
          <button className="btn btn-outline btn-block" onClick={() => app.go('wallet')}>ดูประวัติ Token →</button>
          <p className="muted">Token จะแสดงตามแพ็กเกจที่เลือกในระบบจำลอง</p>
        </div>
      </div>

      <div className="center-buttons">
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Icon name="print" /> พิมพ์บัตร / บันทึก PDF
        </button>
      </div>
    </div>
  );
}
