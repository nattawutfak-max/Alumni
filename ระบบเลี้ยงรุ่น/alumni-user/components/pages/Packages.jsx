import { PACKAGES, money } from '@/lib/config';
import { Icon, GoButton, Steps } from '../ui';

const DETAILS = {
  standard: { icon: 'ticket', summary: 'แพ็กเกจเริ่มต้นสำหรับเข้างานทั่วไป' },
  plus: { icon: 'star', summary: 'เพิ่มสิทธิพิเศษและคูปองอาหารภายในงาน' },
  premium: { icon: 'crown', summary: 'ครบที่สุด ทั้งเข้างานและสิทธิประโยชน์เพิ่มเติม' },
};

// หน้าเลือกแพ็กเกจบัตร
export default function Packages({ app }) {
  const selected = app.state.selectedPackage;
  const packages = Array.isArray(app.state.packages) && app.state.packages.length ? app.state.packages : PACKAGES;

  return (
    <div className="page-container">
      <div className="page-heading">
        <Steps at="packages" />
        <h1>เลือกแพ็กเกจบัตรเข้างาน</h1>
        <p>ทุกแพ็กเกจสามารถเข้าร่วมงานได้ 1 วัน โดยสิทธิประโยชน์แตกต่างกัน</p>
      </div>

      <div className="package-grid">
        {packages.map((p) => (
          <button
            key={p.id}
            className={`package-card ${p.theme || 'standard'} ${selected === String(p.id) ? 'selected' : ''}`}
            onClick={() => app.update({ selectedPackage: p.id })}
          >
            {p.id === 'premium' && <span className="ribbon">แนะนำ</span>}
            <span className="package-icon"><Icon name={DETAILS[p.id]?.icon || p.icon || 'ticket'} /></span>
            <h2>{p.name}</h2>
            <p className="package-summary">{DETAILS[p.id]?.summary || p.detail || 'แพ็กเกจเข้างานพร้อมสิทธิประโยชน์'}</p>
            <div className="package-price">{money(p.price)}</div>
            <ul>{(p.benefits || []).map((b) => <li key={b}>{b}</li>)}</ul>
            <span className="package-select">{selected === String(p.id) ? '✓ เลือกแล้ว' : 'เลือกแพ็กเกจนี้'}</span>
          </button>
        ))}
      </div>

      <div className="center-buttons">
        <GoButton to="shirt" go={app.go} className="btn-primary">ดำเนินการเลือกเสื้อรุ่น →</GoButton>
      </div>
    </div>
  );
}
