import { EVENT } from '@/lib/config';
import { Icon, GoButton, NBSP } from '../ui';

const STEPS = [
  ['01', 'สมัคร / เข้าสู่ระบบ', 'สร้างบัญชีและบันทึกข้อมูลผู้ร่วมงาน'],
  ['02', 'เลือกแพ็กเกจ', 'เลือกบัตรเข้างานที่เหมาะกับคุณ'],
  ['03', 'ชำระเงิน', 'ทดลองชำระด้วย QR บัตร หรือโอนธนาคาร'],
  ['04', 'รับบัตรดิจิทัล', 'รับ QR Pass และดูจำนวน Token ที่ได้รับ'],
];

// หน้าแรก
export default function Landing({ app }) {
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><Icon name="sparkles" /> งานคืนสู่เหย้าศิษย์เก่า</div>
          <h1>กลับมาพบกันอีกครั้ง<br /><em>ในงาน Alumni Reunion</em></h1>
          <p>
            ชวนเพื่อนเก่า รุ่นพี่ รุ่นน้อง และคณาจารย์ กลับมาร่วมสร้างความทรงจำดี ๆ ในงานคืนสู่เหย้าศิษย์เก่า
            พร้อมกิจกรรมพิเศษ บัตรเข้างาน และของที่ระลึกประจำงาน
          </p>
          <div className="event-meta">
            <span><Icon name="calendar" /> {app.state.eventSettings?.eventDate || EVENT.dateLabel}</span>
            <span><Icon name="map-pin" /> {app.state.eventSettings?.venue || EVENT.venue}</span>
          </div>
          <div className="button-row">
            <GoButton to="register" go={app.go} className="btn-primary">ลงทะเบียนเข้าร่วมงาน →</GoButton>
            <GoButton to="packages" go={app.go} className="btn-outline">ดูแพ็กเกจบัตร</GoButton>
          </div>
          <div className="hero-features">
            <div><span><Icon name="users" /></span><b>พบเพื่อนเก่า</b><small>Reconnect with classmates</small></div>
            <div><span><Icon name="star" /></span><b>สิทธิพิเศษ</b><small>แพ็กเกจหลายระดับให้เลือก</small></div>
            <div><span><Icon name="gift" /></span><b>ของที่ระลึก</b><small>มีเสื้อรุ่นและ Token ภายในงาน</small></div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="photo-frame">
            <img alt="ภาพอาคารมหาวิทยาลัยประกอบธีมงาน" src="/assets/campus-crop.jpg" />
            <span className="photo-label">ALUMNI<br />REUNION</span>
          </div>
          <div className="floating-note"><Icon name="sparkles" /> {NBSP} งานตัวอย่างสำหรับสาธิตระบบผู้ใช้งาน</div>
        </div>
      </section>

      <section className="wrap intro-cards">
        {STEPS.map(([no, title, text]) => (
          <div key={no}><span>{no}</span><h3>{title}</h3><p>{text}</p></div>
        ))}
      </section>
    </>
  );
}
