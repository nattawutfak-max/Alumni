'use client';

import { useState } from 'react';
import { Icon } from '../ui';

const GRADUATIONS = ['รุ่น 45', 'รุ่น 46', 'รุ่น 47', 'รุ่น 48', 'รุ่น 49', 'รุ่น 50', 'อื่น ๆ'];

const SAMPLE = {
  firstName: 'อรชา', lastName: 'สุริยะกะมล', email: 'oracha@example.com',
  phone: '089-123-4567', graduation: 'รุ่น 47', program: 'วิทยาการคอมพิวเตอร์',
};

// หน้าลงทะเบียน
export default function Register({ app }) {
  // ข้อมูลในฟอร์ม (ดึงค่าที่เคยกรอกไว้มาแสดง)
  const [form, setForm] = useState(app.state.registration);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  function fillSample() {
    setForm(SAMPLE);
    app.update({ registration: SAMPLE });
    app.notify('เติมข้อมูลตัวอย่างให้แล้ว');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (password.trim().length < 4) return app.notify('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
    if (password.trim() !== confirmPassword.trim()) return app.notify('ยืนยันรหัสผ่านไม่ตรงกัน');
    app.update({ registration: form, loggedIn: true, account: { email: form.email } });
    app.notify('ลงทะเบียนสำเร็จ (ข้อมูลถูกบันทึกไว้ในเบราว์เซอร์)');
    app.go('packages');
  }

  return (
    <div className="page-container slim-container">
      <div className="page-heading">
        <div className="eyebrow">แบบฟอร์มลงทะเบียนผู้ใช้งาน</div>
        <h1>ลงทะเบียนเข้าร่วมงาน</h1>
        <p>ระบบตัวอย่างสำหรับสมัครสมาชิกและบันทึกข้อมูลผู้ร่วมงาน</p>
      </div>

      <div className="register-progress">
        <span className="current">① สร้างบัญชี</span>
        <span>② บันทึกข้อมูลศิษย์เก่า</span>
        <span>③ เลือกแพ็กเกจบัตร</span>
      </div>

      <form id="register-form" className="form-card register-card" onSubmit={handleSubmit}>
        <div className="form-icon"><Icon name="user-plus" /></div>
        <h2>สร้างบัญชีผู้ใช้งาน</h2>
        <p className="muted centered">ข้อมูลในหน้านี้เป็นการจำลองการลงทะเบียน และจะถูกเก็บไว้ในเบราว์เซอร์เท่านั้น</p>

        <div className="form-grid">
          <label>ชื่อ <span>*</span><input required placeholder="เช่น อรชา" {...field('firstName')} /></label>
          <label>นามสกุล <span>*</span><input required placeholder="เช่น สุริยะกะมล" {...field('lastName')} /></label>
          <label className="wide">อีเมล <span>*</span><input type="email" required placeholder="name@example.com" {...field('email')} /></label>
          <label className="wide">
            หมายเลขโทรศัพท์ <span>*</span>
            <input type="tel" pattern="[0-9+() -]{9,15}" required placeholder="08X-XXX-XXXX" {...field('phone')} />
          </label>
          <label>
            รุ่นที่สำเร็จการศึกษา <span>*</span>
            <select required {...field('graduation')}>
              <option value="">เลือกช่วงรุ่น</option>
              {GRADUATIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label>คณะ / สาขา <span>*</span><input required placeholder="เช่น วิทยาการคอมพิวเตอร์" {...field('program')} /></label>
          <label>
            รหัสผ่าน <span>*</span>
            <input name="password" type="password" minLength={4} required placeholder="ตั้งรหัสผ่านสำหรับตัวอย่างระบบ"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label>
            ยืนยันรหัสผ่าน <span>*</span>
            <input name="confirmPassword" type="password" minLength={4} required placeholder="กรอกรหัสผ่านเดิมอีกครั้ง"
              value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </label>
        </div>

        <div className="form-callout">
          <Icon name="check-circle" /> เมื่อกดบันทึก ระบบจะถือว่าลงทะเบียนสำเร็จแบบจำลอง และพาไปยังหน้าเลือกแพ็กเกจทันที
        </div>
        <div className="button-row register-actions">
          <button type="button" className="btn btn-outline" onClick={fillSample}>กรอกข้อมูลตัวอย่างอัตโนมัติ</button>
          <button type="submit" className="btn btn-primary">บันทึกและเลือกแพ็กเกจ →</button>
        </div>
      </form>
    </div>
  );
}
