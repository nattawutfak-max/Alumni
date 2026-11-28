'use client';

import { useEffect, useRef, useState } from 'react';

export default function KioskPage() {
  const [code, setCode] = useState('');
  const [popup, setPopup] = useState(null);
  const [stats, setStats] = useState({ checkedIn: 0, total: 0 });
  const [eventName, setEventName] = useState('งานเลี้ยงรุ่น');

  // ข้อมูลล่าสุดของการ์ด 2 ใบด้านล่าง
  const [lastCheckin, setLastCheckin] = useState(null);
  const [lastError, setLastError] = useState('');
  const [active, setActive] = useState('');

  // กล้อง
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraMsg, setCameraMsg] = useState('');
  const [scanned, setScanned] = useState(null);

  const scanner = useRef(null);
  const inputBox = useRef(null);
  const lastScan = useRef({ code: '', time: 0 });

  // โหลดสถิติตอนเปิดหน้า และทุก 10 วินาที
  useEffect(() => {
    loadStats();
    inputBox.current.focus();
    const timer = setInterval(loadStats, 10000);
    return () => clearInterval(timer);
  }, []);

  // ปิดป๊อปอัปเองหลัง 4 วินาที
  useEffect(() => {
    if (!popup) return;
    const timer = setTimeout(closePopup, 4000);
    return () => clearTimeout(timer);
  }, [popup]);

  // เมื่อกล้องสแกนได้ ให้ส่งรหัสไปตรวจ
  useEffect(() => {
    if (scanned) {
      checkCode(scanned.text);
    }
  }, [scanned]);

  async function loadStats() {
    const res = await fetch('/api/stats', { cache: 'no-store' });
    const data = await res.json();
    setStats(data);
    setEventName(data.event.name);
  }

  function closePopup() {
    setPopup(null);
    inputBox.current.focus();
  }

  async function checkCode(text) {
    const value = text.trim();
    if (!value || popup) return;

    // กันสแกนรหัสเดิมซ้ำภายใน 4 วินาที
    const now = Date.now();
    if (value === lastScan.current.code && now - lastScan.current.time < 4000) return;
    lastScan.current = { code: value, time: now };

    try {
      await doCheckin(value);
    } catch (err) {
      setActive('error');
      setPopup({ type: 'err', icon: '!', title: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    }
    loadStats();
  }

  async function doCheckin(value) {
    const data = await postJson('/api/checkin', { code: value });

    if (data.status === 'not_found') {
      showNotFound(value);
      return;
    }

    const guest = data.guest;
    const already = data.status === 'already';
    setLastCheckin({ name: guest.name, generation: guest.generation, already: already });
    setActive('checkin');
    setPopup({ type: already ? 'warn' : 'ok', guest: guest, already: already });
    beep(true);
  }

  function showNotFound(value) {
    setLastError('รหัส: ' + value);
    setActive('error');
    setPopup({ type: 'err', icon: '✕', title: 'ไม่พบข้อมูล QR', hint: 'กรุณาตรวจสอบอีกครั้ง หรือติดต่อเจ้าหน้าที่' });
    beep(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    checkCode(code);
    setCode('');
  }

  async function toggleCamera() {
    // ถ้าเปิดอยู่ให้ปิด
    if (cameraOn) {
      await scanner.current.stop();
      scanner.current.clear();
      setCameraOn(false);
      setCameraMsg('');
      return;
    }

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      scanner.current = new Html5Qrcode('reader');
      await scanner.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },
        (text) => setScanned({ text: text, time: Date.now() })
      );
      setCameraOn(true);
      setCameraMsg('กล้องพร้อมใช้งาน ยื่น QR ให้อยู่ในกรอบ');
    } catch (err) {
      setCameraMsg('เปิดกล้องไม่ได้: ' + err);
    }
  }

  return (
    <>
      <main className="kiosk">
        <header className="header">
          <div className="brand">
            <MonitorIcon />
            <span>KIOSK <small>(คีออส)</small></span>
          </div>
          <div className="desc">
            <b>ระบบเช็กอินหน้างาน</b>
            สำหรับสแกน QR เพื่อตรวจสอบสิทธิ์และเช็กอินเข้างาน
          </div>
          <button
            type="button"
            className="app-switch"
            onClick={() => window.open(`${window.location.protocol}//${window.location.hostname}:3003/`, '_blank', 'noopener,noreferrer')}
          >
            หน้าผู้ใช้
          </button>
        </header>

        <section className="main">
          <Bunting />

          <div className="badge-top">
            <CapIcon /> Alumni Reunion
          </div>
          <h1>เช็กอินเข้างาน</h1>
          <p className="sub">{eventName}</p>

          <div className="scan-area">
            <div className={cameraOn ? 'scan-box live' : 'scan-box'}>
              <div id="reader"></div>
              <div className="corners"><span></span><span></span><span></span><span></span></div>
              <div className="laser"></div>
              <ScanIcon />
            </div>
            <Lanyard />
          </div>

          <p className="hint">กรุณาสแกน QR Code<br />จากบัตรเข้าร่วมงานของคุณ</p>

          <div className="controls">
            <button className="btn ghost" onClick={toggleCamera}>
              {cameraOn ? 'ปิดกล้อง' : 'เปิดกล้อง'}
            </button>
            <form onSubmit={handleSubmit} autoComplete="off">
              <input
                ref={inputBox}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="หรือพิมพ์รหัส เช่น SPU63-001"
              />
              <button className="btn" type="submit">ตกลง</button>
            </form>
          </div>
          <div className="cam-msg">{cameraMsg}</div>
        </section>

        <section className="status-row">
          <div className={active === 'checkin' ? 'status ok pulse' : 'status ok'}>
            <h3><span className="ico">✓</span>เช็กอินสำเร็จ</h3>
            <div className="body">
              <div className="emoji">🧑‍🎓</div>
              <div className="big">{lastCheckin ? lastCheckin.name : 'เช็กอินสำเร็จ!'}</div>
              <div className="small">
                {lastCheckin
                  ? 'รุ่น ' + lastCheckin.generation + (lastCheckin.already ? ' (เช็กอินแล้ว)' : '')
                  : 'รอสแกน...'}
              </div>
            </div>
          </div>

          <div className={active === 'error' ? 'status err pulse' : 'status err'}>
            <h3><span className="ico">✕</span>QR ไม่ถูกต้อง</h3>
            <div className="body">
              <div className="emoji">⚠️</div>
              <div className="big">ไม่พบข้อมูล QR</div>
              <div className="small">{lastError || 'กรุณาตรวจสอบอีกครั้ง'}</div>
            </div>
          </div>
        </section>

        <p className="footer">
          เช็กอินแล้ว <b>{stats.checkedIn}</b> / <b>{stats.total}</b> คน
        </p>
      </main>

      {popup && (
        <div className="overlay show">
          <Popup popup={popup} onClose={closePopup} />
        </div>
      )}
    </>
  );
}

// ป๊อปอัปแสดงผลการสแกน
function Popup({ popup, onClose }) {
  const guest = popup.guest;

  return (
    <div className={'result ' + popup.type}>
      {(popup.type === 'ok' || popup.type === 'warn') && (
        <>
          <div className="circle">{popup.already ? '!' : '✓'}</div>
          <h2>{popup.already ? 'เช็กอินไปแล้ว' : 'เช็กอินสำเร็จ!'}</h2>
          <div className="name">{guest.name}</div>
          <p>รุ่น {guest.generation} · รหัส {guest.code}</p>
          <p>
            {popup.already
              ? 'เมื่อ ' + new Date(guest.checkedInAt).toLocaleTimeString('th-TH')
              : 'ยินดีต้อนรับกลับบ้าน 🎉'}
          </p>
        </>
      )}

      {popup.type === 'err' && (
        <>
          <div className="circle">{popup.icon}</div>
          <h2>{popup.title}</h2>
          {popup.hint && <p>{popup.hint}</p>}
        </>
      )}

      <br />
      <button className="btn" onClick={onClose}>ตกลง</button>
    </div>
  );
}

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

// เสียงติ๊ด สำเร็จเสียงสูง ไม่สำเร็จเสียงต่ำ
function beep(success) {
  const ctx = new AudioContext();
  const sound = ctx.createOscillator();
  sound.frequency.value = success ? 880 : 220;
  sound.connect(ctx.destination);
  sound.start();
  sound.stop(ctx.currentTime + 0.2);
}

// ---------- รูปไอคอน (SVG) ----------

function MonitorIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

function CapIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="#0d2a6b">
      <path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3z" />
      <path d="M5 13.2v3.6L12 21l7-4.2v-3.6L12 17l-7-3.8z" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg className="placeholder" width="90" height="90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M4 12h16" />
    </svg>
  );
}

// ธงประดับด้านบน
function Bunting() {
  const colors = ['#ff8fab', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'];
  const flags = [];

  for (let i = 0; i < 14; i++) {
    const x = 10 + i * 37;
    const t = x / 520;
    const y = 4 + 32 * t * (1 - t);
    flags.push(<path key={i} d={`M${x} ${y} l14 0 l-7 16 z`} fill={colors[i % 5]} />);
  }

  return (
    <svg className="bunting" viewBox="0 0 520 40" preserveAspectRatio="none">
      <path d="M0 4 Q260 20 520 4" stroke="#9fb7e0" fill="none" strokeWidth="1.5" />
      {flags}
    </svg>
  );
}

// รูปบัตรห้อยคอ
function Lanyard() {
  return (
    <svg className="lanyard" viewBox="0 0 100 170">
      <path d="M30 0 L48 60 M70 0 L52 60" stroke="#8b5cf6" strokeWidth="7" strokeLinecap="round" />
      <rect x="44" y="56" width="12" height="14" rx="3" fill="#c4b5fd" />
      <rect x="8" y="66" width="84" height="100" rx="10" fill="#fff4c2" stroke="#e6c766" strokeWidth="2" />
      <text x="50" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0d2a6b">Alumni</text>
      <text x="50" y="101" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0d2a6b">Reunion</text>
      <rect x="30" y="110" width="40" height="40" fill="#fff" />
      <g fill="#0d2a6b">
        <rect x="32" y="112" width="12" height="12" />
        <rect x="56" y="112" width="12" height="12" />
        <rect x="32" y="136" width="12" height="12" />
        <rect x="48" y="128" width="6" height="6" />
        <rect x="58" y="138" width="6" height="6" />
      </g>
    </svg>
  );
}
