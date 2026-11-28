'use client';

import { useEffect, useState } from 'react';
import qrcode from 'qrcode-generator';

export default function AdminPage() {
  const [stats, setStats] = useState({ total: 0, checkedIn: 0, tokensSpent: 0 });
  const [guests, setGuests] = useState([]);
  const [logs, setLogs] = useState([]);

  // ฟอร์มเพิ่มแขก
  const [name, setName] = useState('');
  const [generation, setGeneration] = useState('');
  const [message, setMessage] = useState('');

  // ฟอร์มเติมโทเคน
  const [topupCode, setTopupCode] = useState('');
  const [topupAmount, setTopupAmount] = useState('');
  const [topupMessage, setTopupMessage] = useState('');

  useEffect(() => {
    loadAll();
    const timer = setInterval(loadAll, 10000);
    return () => clearInterval(timer);
  }, []);

  async function loadAll() {
    const statsRes = await fetch('/api/stats', { cache: 'no-store' });
    setStats(await statsRes.json());

    const guestsRes = await fetch('/api/guests', { cache: 'no-store' });
    setGuests(await guestsRes.json());

    const logsRes = await fetch('/api/logs', { cache: 'no-store' });
    setLogs(await logsRes.json());
  }

  async function addGuest(e) {
    e.preventDefault();

    const res = await fetch('/api/guests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, generation: generation }),
    });
    const data = await res.json();

    if (res.ok) {
      setMessage('เพิ่ม ' + data.name + ' (' + data.code + ') แล้ว');
      setName('');
      setGeneration('');
    } else {
      setMessage(data.error);
    }
    loadAll();
  }

  async function topup(e) {
    e.preventDefault();

    const res = await fetch('/api/topup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: topupCode, amount: topupAmount }),
    });
    const data = await res.json();

    if (res.ok) {
      setTopupMessage('เติม ' + data.amount + ' โทเคนให้ ' + data.guest.name + ' แล้ว (คงเหลือ ' + data.guest.tokens + ')');
      setTopupAmount('');
    } else {
      setTopupMessage(data.error);
    }
    loadAll();
  }

  async function deleteGuest(id) {
    if (!confirm('ลบผู้ร่วมงานคนนี้?')) return;
    await fetch('/api/guests/' + id, { method: 'DELETE' });
    loadAll();
  }

  async function resetData() {
    if (!confirm('ลบรายชื่อและประวัติทั้งหมด?')) return;
    await fetch('/api/reset', { method: 'POST' });
    loadAll();
  }

  function formatTime(iso) {
    return new Date(iso).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  }

  function logText(log) {
    let text = new Date(log.at).toLocaleTimeString('th-TH') + ' · ';
    if (log.type === 'checkin') text += '✅ เช็กอิน';
    if (log.type === 'spend') text += '🪙 ใช้โทเคน';
    if (log.type === 'topup') text += '💰 เติมโทเคน';
    if (log.type === 'invalid') text += '❌ QR ไม่ถูกต้อง';
    text += ' · ' + (log.name || log.code);
    if (log.type === 'spend') text += ' · -' + log.amount + ' โทเคน';
    if (log.type === 'topup') text += ' · +' + log.amount + ' โทเคน';
    return text;
  }

  return (
    <div className="admin">
      <div className="panel no-print">
        <h2>📊 ภาพรวมงาน · <a href="/">ไปหน้า KIOSK</a></h2>
        <div className="stats">
          <div className="stat"><b>{stats.total}</b><span>ผู้ลงทะเบียน</span></div>
          <div className="stat"><b>{stats.checkedIn}</b><span>เช็กอินแล้ว</span></div>
          <div className="stat"><b>{stats.total - stats.checkedIn}</b><span>ยังไม่มา</span></div>
          <div className="stat"><b>{stats.tokensSpent}</b><span>โทเคนที่ใช้ไป</span></div>
        </div>
      </div>

      <div className="panel no-print">
        <h2>➕ เพิ่มผู้ร่วมงาน</h2>
        <form className="form-row" onSubmit={addGuest}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล" required />
          <input value={generation} onChange={(e) => setGeneration(e.target.value)} type="number" min="63" placeholder="รุ่น (ตั้งแต่ 63)" required />
          <button className="btn" type="submit">เพิ่ม</button>
        </form>
        <p className="cam-msg">{message} (โทเคนเริ่มต้น 0)</p>
      </div>

      <div className="panel no-print">
        <h2>💰 เติมโทเคน</h2>
        <form className="form-row" onSubmit={topup}>
          <select value={topupCode} onChange={(e) => setTopupCode(e.target.value)} required>
            <option value="">-- เลือกผู้ร่วมงาน --</option>
            {guests.map((g) => (
              <option key={g.id} value={g.code}>
                {g.code} · {g.name} (มี {g.tokens})
              </option>
            ))}
          </select>
          <input value={topupAmount} onChange={(e) => setTopupAmount(e.target.value)} type="number" min="1" placeholder="จำนวนโทเคน" required />
          <button className="btn" type="submit">เติม</button>
        </form>
        <p className="cam-msg">{topupMessage}</p>
      </div>

      <div className="panel no-print">
        <h2>👥 รายชื่อ</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัส</th>
                <th>ชื่อ</th>
                <th>รุ่น</th>
                <th>โทเคน</th>
                <th>สถานะ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id}>
                  <td><b>{g.code}</b></td>
                  <td>{g.name}</td>
                  <td>{g.generation}</td>
                  <td>{g.tokens}</td>
                  <td>
                    {g.checkedIn ? (
                      <span className="pill ok">เช็กอิน {formatTime(g.checkedInAt)}</span>
                    ) : (
                      <span className="pill no">ยังไม่มา</span>
                    )}
                  </td>
                  <td>
                    <button className="btn ghost" onClick={() => deleteGuest(g.id)}>ลบ</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>
          🎫 บัตร QR <button className="btn ghost no-print" onClick={() => window.print()}>พิมพ์บัตร</button>
        </h2>
        <div className="cards">
          {guests.map((g) => (
            <div className="ticket" key={g.id}>
              <div className="t-head">Alumni Reunion</div>
              <QrImage text={g.code} />
              <div className="t-name">{g.name}</div>
              <div className="t-meta">รุ่น {g.generation} · {g.code}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel no-print">
        <h2>🕒 ประวัติล่าสุด</h2>
        <div className="log">
          {logs.length === 0 && <div>ยังไม่มีรายการ</div>}
          {logs.map((log) => (
            <div key={log.id}>{logText(log)}</div>
          ))}
        </div>
        <p>
          <button className="btn red" onClick={resetData}>ล้างข้อมูลทั้งหมด</button>
        </p>
      </div>
    </div>
  );
}

// สร้างรูป QR จากรหัสแขก
function QrImage({ text }) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  return <div dangerouslySetInnerHTML={{ __html: svg }} />;
}
