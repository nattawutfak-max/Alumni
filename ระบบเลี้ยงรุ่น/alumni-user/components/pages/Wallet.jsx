import { Icon, GoButton } from '../ui';

// หน้ากระเป๋า Token
export default function Wallet({ app }) {
  const t = app.state.ticket;

  return (
    <div className="page-container slim-container">
      <div className="page-heading">
        <h1>กระเป๋า Token</h1>
        <p>แสดงยอด Token สำหรับใช้ภายในงานแบบจำลอง</p>
      </div>

      <div className="form-card wallet-page">
        <div className="wallet-icon"><Icon name="coins" /></div>
        <p>ยอด Token คงเหลือ</p>
        <strong>{(t?.tokens || 0).toLocaleString()} Token</strong>
        <div className="price-table">
          <div><span>ประวัติรายการ</span><span>จำนวน</span></div>
          {t ? (
            <div><span>ได้รับจากแพ็กเกจ {t.packageName}</span><b>+{t.tokens}</b></div>
          ) : (
            <div><span>ยังไม่มีรายการ</span><span>—</span></div>
          )}
        </div>
        <div className="form-callout">
          ในระบบจริง Wallet จะเชื่อมต่อกับ Backend กลาง โดยผู้ดูแลสามารถเติม Token และร้านค้าสามารถหัก Token เมื่อมีการใช้งาน
        </div>
        <GoButton to="ticket" go={app.go} className="btn-outline">← กลับไปบัตรของฉัน</GoButton>
      </div>
    </div>
  );
}
