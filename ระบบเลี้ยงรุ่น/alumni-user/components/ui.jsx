// คอมโพเนนต์เล็ก ๆ ที่ใช้ซ้ำหลายหน้า
import { Fragment } from 'react';

// ไอคอนจากไฟล์ public/assets/icons.svg
export function Icon({ name, className = '' }) {
  return (
    <svg className={`ui-icon ${className}`} aria-hidden="true">
      <use href={`/assets/icons.svg#i-${name}`} />
    </svg>
  );
}

// ปุ่มเปลี่ยนหน้า
export function GoButton({ to, go, className = '', children }) {
  return (
    <button type="button" className={`btn ${className}`} onClick={() => go(to)}>
      {children}
    </button>
  );
}

// แถบขั้นตอน แพ็กเกจ → เสื้อ → ตะกร้า
const STEPS = [
  ['packages', 'แพ็กเกจบัตร'],
  ['shirt', 'เสื้อรุ่น'],
  ['cart', 'ตรวจสอบรายการ'],
];

export function Steps({ at }) {
  return (
    <div className="steps">
      {STEPS.map(([key, text], i) => (
        <Fragment key={key}>
          <div className={`step ${at === key ? 'active' : ''}`}>
            <span className="step-count">{i + 1}</span>
            {text}
          </div>
          {i < STEPS.length - 1 && <span className="step-line"></span>}
        </Fragment>
      ))}
    </div>
  );
}

// ช่องว่างแบบ &nbsp; ที่ใช้ในดีไซน์เดิม
export const NBSP = ' ';
