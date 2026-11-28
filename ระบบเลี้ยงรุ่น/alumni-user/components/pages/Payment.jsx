'use client';

import { useState } from 'react';
import { money } from '@/lib/config';
import { calculateOrder, newOrder } from '@/lib/orders';
import { Icon, NBSP } from '../ui';

const METHODS = [
  { id: 'qr', icon: 'qr-code', title: 'QR PromptPay / Thai QR', subtitle: 'แสดง QR ชำระเงินแบบจำลอง พร้อมยอดและเวลาหมดอายุ' },
  { id: 'card', icon: 'credit-card', title: 'บัตรเครดิต / เดบิต', subtitle: 'กรอกข้อมูลบัตรทดสอบเพื่อจำลองการชำระเงิน' },
  { id: 'bank', icon: 'landmark', title: 'โอนผ่านธนาคาร', subtitle: 'แสดงรายละเอียดบัญชีสมมติและเลขอ้างอิงรายการ' },
];

// หน้าชำระเงิน (จำลอง ไม่มีการตัดเงินจริง)
// paymentStep: 'select' = เลือกวิธีชำระ, 'confirm' = ยืนยันการชำระ
export default function Payment({ app }) {
  const { state } = app;
  const d = calculateOrder(state);
  const confirming = state.paymentStep !== 'select';

  return (
    <div className="page-container">
      <div className="page-heading">
        <div className="eyebrow">ระบบชำระเงินแบบจำลอง</div>
        <h1>ชำระเงิน</h1>
        <p>เลือกช่องทางชำระเงินและทดลองขั้นตอนการชำระเงินจนถึงการรับบัตร</p>
      </div>

      <div className="payment-layout">
        <section className="form-card summary-panel">
          <h2>สรุปรายการ</h2>
          <div className="cart-item">
            <span className="item-icon gold"><Icon name="crown" /></span>
            <div><b>แพ็กเกจ {d.package.name}</b><small>บัตรเข้างาน 1 วัน</small></div>
            <b>{money(d.packageCost)}</b>
          </div>
          {d.shirts.map((item) => (
            <div className="cart-item" key={item.productId || item.size}>
              <span className="item-icon purple"><Icon name="shirt" /></span>
              <div><b>{item.name} ({item.size}) × {item.quantity}</b></div>
              <b>{money(Number(item.quantity) * item.price)}</b>
            </div>
          ))}
          <div className="price-table">
            <div><span>ยอดสินค้า</span><b>{money(d.subtotal)}</b></div>
            <div><span>ค่าธรรมเนียมระบบ (จำลอง)</span><b>{money(d.fee)}</b></div>
            <div className="price-total"><b>ยอดชำระทั้งหมด</b><strong>{money(d.total)}</strong></div>
          </div>
          <div className="security-note">
            <Icon name="shield-check" /> หน้านี้เป็นระบบจำลองเพื่อการสาธิตเท่านั้น ไม่มีการตัดเงินจริงหรือบันทึกข้อมูลการเงินจริง
          </div>
        </section>

        <section className="form-card payment-panel">
          <h2>เลือกวิธีชำระเงิน</h2>
          <div className="payment-options">
            {METHODS.map((m) => (
              <button
                key={m.id}
                className={`payment-option ${state.method === m.id ? 'active' : ''}`}
                onClick={() => app.update({ method: m.id, paymentStep: 'select' })}
              >
                <span className="radio-circle"></span>
                <span className="pay-icon"><Icon name={m.icon} /></span>
                <span><b>{m.title}</b><small>{m.subtitle}</small></span>
              </button>
            ))}
          </div>

          {!confirming ? (
            <>
              <div className="method-preview-shell">
                <PaymentPreview method={state.method} total={d.total} confirm={false} />
              </div>
              <button
                className="btn btn-primary btn-block"
                onClick={() => app.update({ order: newOrder(state), paymentStep: 'confirm' })}
              >
                ดำเนินการชำระเงินแบบจำลอง {money(d.total)} →
              </button>
            </>
          ) : (
            <div className="payment-stage">
              <PaymentPreview method={state.method} total={d.total} confirm={true} onCardPaid={app.finishPayment} notify={app.notify} />
              {state.method !== 'card' && (
                <button className="btn btn-primary btn-block" onClick={app.finishPayment} disabled={app.paymentProcessing}>
                  {app.paymentProcessing ? 'กำลังบันทึกผู้ร่วมงาน...' : 'ฉันชำระเงินแล้ว (ยืนยันแบบจำลอง)'}
                </button>
              )}
              <button className="text-link stage-back" onClick={() => app.update({ paymentStep: 'select' })}>
                ← กลับไปเลือกวิธีชำระเงิน
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// กล่องแสดงรายละเอียดของแต่ละวิธีชำระเงิน
function PaymentPreview({ method, total, confirm, onCardPaid, notify }) {
  // เลขอ้างอิงโอนธนาคาร สร้างครั้งเดียวต่อการแสดงผล
  const [bankRef] = useState(() => 'AR-' + String(Date.now()).slice(-6));

  if (method === 'qr') {
    return (
      <div className="demo-pay-card qr-pay-card">
        <div className="pay-head">
          <div>
            <span className="pay-badge"><Icon name="qr-code" /> พร้อมเพย์ • ระบบทดลอง</span>
            <h3>ชำระด้วย QR พร้อมเพย์</h3>
          </div>
          <div className="pay-amount">{money(total)}</div>
        </div>
        <div className="pay-body qr-body">
          <div className="qr-box"><img src="/assets/demo-qr.png" alt="QR Demo" /></div>
          <div className="pay-info-list">
            <div><span>ผู้รับเงิน</span><b>Alumni Reunion Demo</b></div>
            <div><span>เลขอ้างอิง</span><b>AR-{String(total).padStart(6, '0')}</b></div>
            <div><span>เวลาหมดอายุ</span><b>10:00 นาที</b></div>
          </div>
        </div>
        <div className="pay-note">สแกนตัวอย่างเพื่อสาธิตหน้าตาระบบเท่านั้น QR นี้ไม่สามารถใช้โอนเงินจริงได้</div>
      </div>
    );
  }

  if (method === 'card') {
    function handleCardSubmit(e) {
      e.preventDefault();
      const f = new FormData(e.target);
      const number = String(f.get('number') || '').replace(/\s|-/g, '');
      const expiry = String(f.get('expiry') || '').trim();
      const cvv = String(f.get('cvv') || '').trim();
      // รับเฉพาะข้อมูลบัตรทดสอบเท่านั้น
      if (number !== '4242424242424242' || expiry !== '12/30' || cvv !== '123') {
        notify('กรุณาใช้ข้อมูลบัตรทดสอบ 4242 4242 4242 4242 / 12/30 / 123');
        return;
      }
      onCardPaid();
    }

    return (
      <div className="demo-pay-card card-pay-card">
        <div className="test-card">
          <small>ALUMNI REUNION • TEST CARD</small>
          <strong>4242 4242 4242 4242</strong>
          <span>DEMO USER {NBSP}{NBSP} 12/30</span>
        </div>
        <div className="test-card-help">ใช้ข้อมูลทดสอบนี้เพื่อจำลองการชำระเงิน • CVV 123</div>
        {confirm ? (
          <form id="card-form" className="form-grid" onSubmit={handleCardSubmit}>
            <label className="wide">หมายเลขบัตร<input required inputMode="numeric" name="number" placeholder="4242 4242 4242 4242" /></label>
            <label>วันหมดอายุ<input required name="expiry" placeholder="12/30" /></label>
            <label>CVV<input required name="cvv" placeholder="123" /></label>
            <label className="wide">ชื่อบนบัตร<input name="holder" placeholder="DEMO USER" /></label>
            <button className="btn btn-primary btn-block wide" type="submit">ยืนยันชำระเงินจำลอง →</button>
          </form>
        ) : (
          <div className="preview-form-list">
            <div>หมายเลขบัตร • วันหมดอายุ • CVV</div>
            <div>รองรับเฉพาะข้อมูลทดสอบเพื่อสาธิตขั้นตอน</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="demo-pay-card bank-pay-card">
      <div className="pay-head">
        <div>
          <span className="pay-badge"><Icon name="landmark" /> โอนผ่านธนาคาร • ระบบทดลอง</span>
          <h3>โอนผ่านธนาคาร</h3>
        </div>
        <div className="pay-amount">{money(total)}</div>
      </div>
      <div className="pay-info-list bank-list">
        <div><span>ธนาคาร</span><b>ธนาคารตัวอย่างเพื่อการสาธิต</b></div>
        <div><span>ชื่อบัญชี</span><b>Alumni Reunion Demo</b></div>
        <div><span>เลขบัญชี</span><b>123-4-56789-0</b></div>
        <div><span>เลขอ้างอิง</span><b>{bankRef}</b></div>
      </div>
      <div className="pay-note">แสดงข้อมูลบัญชีสมมติสำหรับการสาธิตเท่านั้น ไม่มีการโอนเงินจริง</div>
    </div>
  );
}
