'use client';

import { useState } from 'react';
import { Icon } from '../ui';

// หน้าเข้าสู่ระบบ (ระบบจำลอง ยังไม่ตรวจสอบบัญชีจริง)
export default function Login({ app }) {
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const email = String(new FormData(e.target).get('email') || '').trim();
    app.login(email, 'เข้าสู่ระบบตัวอย่างแล้ว (ยังไม่ตรวจสอบบัญชีจริง)');
  }

  return (
    <div className="center-stage">
      <div className="form-card login-card">
        <div className="top-symbol"><Icon name="lock" /></div>
        <div className="eyebrow centered">ALUMNI REUNION</div>
        <h1 className="page-title">เข้าสู่ระบบ</h1>
        <p className="page-subtitle">สำหรับผู้เข้าร่วมงานคืนสู่เหย้าศิษย์เก่า</p>

        <form id="login-form" className="form-fields" onSubmit={handleSubmit}>
          <label>
            อีเมล <span>*</span>
            <input name="email" type="email" placeholder="example@alumni.ac.th" required autoComplete="email" />
          </label>
          <label>
            รหัสผ่าน <span>*</span>
            <div className="password-box">
              <input name="password" type={showPassword ? 'text' : 'password'} minLength={4} placeholder="••••••••" required />
              <button type="button" aria-label="แสดงรหัสผ่าน" onClick={() => setShowPassword((v) => !v)}>
                <Icon name="eye" />
              </button>
            </div>
          </label>
          <div className="between-line">
            <label className="checkbox-line"><input type="checkbox" /> จดจำการเข้าสู่ระบบ</label>
            <button
              type="button"
              className="text-link"
              onClick={() => app.notify('ระบบรีเซ็ตรหัสผ่านจริงจะเชื่อม Backend ภายหลัง — ใช้ Demo Login ไปก่อนได้')}
            >
              ลืมรหัสผ่าน?
            </button>
          </div>
          <button className="btn btn-primary btn-block" type="submit">เข้าสู่ระบบ →</button>
        </form>

        <div className="or-line">หรือ</div>
        <button
          className="btn btn-outline btn-block"
          onClick={() => app.login('demo@alumni.test', 'เข้าสู่ระบบทดลองสำเร็จ')}
        >
          ทดลองใช้งานทันที (Demo)
        </button>
        <p className="below-form">
          ยังไม่มีบัญชี? <button className="text-link" onClick={() => app.go('register')}>สมัครสมาชิก</button>
        </p>
      </div>
    </div>
  );
}
