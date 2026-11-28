'use client';

import { useState } from 'react';
import { Icon } from './ui';

const NAV = [
  ['home', 'หน้าแรก', 'home'],
  ['register', 'ลงทะเบียน', 'user-plus'],
  ['packages', 'แพ็กเกจบัตร', 'ticket'],
  ['shirt', 'เสื้อรุ่น', 'shirt'],
  ['cart', 'ตะกร้า', 'shopping-cart'],
  ['ticket', 'บัตรของฉัน', 'qr-code'],
  ['wallet', 'กระเป๋า Token', 'wallet'],
];

// โครงหน้าเว็บ: แถบเมนูด้านบน + เนื้อหา + ส่วนท้าย
export default function Shell({ state, go, logout, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function goAndClose(page) {
    setMenuOpen(false);
    go(page);
  }

  function openKiosk() {
    window.open(`${window.location.protocol}//${window.location.hostname}:3002/`, '_blank', 'noopener,noreferrer');
  }

  // เมนูเสื้อรุ่นและตะกร้าบนจอใหญ่ จะแสดงเมื่อเข้าสู่ระบบแล้ว
  const desktopNav = NAV.filter(([id]) => !['shirt', 'cart'].includes(id) || state.loggedIn);
  const cartCount = (state.cartItems || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="topbar wrap">
          <button type="button" className="brand" onClick={() => goAndClose('home')}>
            <span className="brand-icon"><Icon name="graduation-cap" /></span>
            <span className="brand-word">Alumni <b>Reunion</b></span>
          </button>

          <nav className="desktop-nav" aria-label="เมนูหลัก">
            {desktopNav.map(([id, text, icon]) => (
              <button
                key={id}
                type="button"
                className={`nav-link ${state.page === id ? 'active' : ''}`}
                onClick={() => goAndClose(id)}
              >
                <Icon name={icon} />{id === 'cart' && cartCount ? `${text} (${cartCount})` : text}
              </button>
            ))}
          </nav>

          <div className="nav-actions">
            <button className="btn btn-outline btn-small" type="button" onClick={openKiosk}>KIOSK เช็กอิน</button>
            {state.loggedIn ? (
              <>
                <span className="user-chip">● ผู้ใช้สาธิต</span>
                <button className="btn btn-outline btn-small" onClick={logout}>ออกจากระบบ</button>
              </>
            ) : (
              <>
                <button className="btn btn-outline btn-small" onClick={() => goAndClose('login')}>เข้าสู่ระบบ</button>
                <button className="btn btn-primary btn-small" onClick={() => goAndClose('register')}>สมัครสมาชิก</button>
              </>
            )}
          </div>

          <button
            type="button"
            className="menu-button"
            aria-label="เปิดเมนู"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name="menu" />
          </button>
        </div>

        <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
          {NAV.map(([id, text, icon]) => (
            <button key={id} onClick={() => goAndClose(id)}>
              <Icon name={icon} />{id === 'cart' && cartCount ? `${text} (${cartCount})` : text}
            </button>
          ))}
          <button onClick={() => { setMenuOpen(false); openKiosk(); }}>KIOSK เช็กอิน</button>
        </div>
      </header>

      <main className={`main-content ${state.page === 'home' ? 'home-main' : ''}`}>{children}</main>

      <footer className="footer">
        <span>© Alumni Reunion Management System • ระบบผู้ใช้งาน (ต้นแบบ)</span>
        <span>ระบบจำลอง • ยังไม่มีการตัดเงินจริง</span>
      </footer>
    </div>
  );
}
