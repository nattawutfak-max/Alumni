import { money } from '@/lib/config';
import { Icon, GoButton } from '../ui';

// หน้าชำระเงินสำเร็จ
export default function Success({ app }) {
  const o = app.state.order;

  return (
    <div className="page-container slim-container">
      <div className="form-card success-card">
        <div className="success-icon"><Icon name="check" /></div>
        <h1>ชำระเงินสำเร็จ</h1>
        <p>ระบบได้สร้างบัตรเข้าร่วมงาน <b>แบบจำลอง</b> ให้เรียบร้อยแล้ว</p>
        <div className="receipt">
          <div><span>เลขคำสั่งซื้อ</span><b>{o?.id || '-'}</b></div>
          <div><span>แพ็กเกจที่เลือก</span><b>{o?.package?.name || '-'}</b></div>
          <div><span>ยอดชำระ</span><b>{money(o?.total)}</b></div>
          <div><span>สถานะ</span><b className="green">ชำระสำเร็จ (Demo)</b></div>
        </div>
        <div className="button-row centered-buttons">
          <GoButton to="ticket" go={app.go} className="btn-primary">ดูบัตรของฉัน →</GoButton>
          <GoButton to="home" go={app.go} className="btn-outline">กลับหน้าแรก</GoButton>
        </div>
      </div>
    </div>
  );
}
