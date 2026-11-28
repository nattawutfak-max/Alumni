import { money } from '@/lib/config';
import { calculateOrder } from '@/lib/orders';
import { Icon, GoButton, Steps, NBSP } from '../ui';

// หน้าตะกร้า / ตรวจสอบรายการ
export default function Cart({ app }) {
  const { state } = app;
  const d = calculateOrder(state);

  return (
    <div className="page-container">
      <div className="page-heading">
        <Steps at="cart" />
        <h1>ตรวจสอบรายการสั่งซื้อ</h1>
        <p>ตรวจสอบรายการก่อนเข้าสู่ขั้นตอนการชำระเงิน</p>
      </div>

      <div className="checkout-layout">
        <section className="form-card">
          <h2>สรุปรายการสั่งซื้อ</h2>
          <div className="cart-item">
            <span className="item-icon gold"><Icon name="crown" /></span>
            <div><b>แพ็กเกจ {d.package.name}</b><small>บัตรเข้าร่วมงาน 1 วัน · {d.package.tokens} Token</small></div>
            <b>{money(d.packageCost)}</b>
          </div>

          {d.shirts.length ? d.shirts.map((item) => (
            <div className="cart-item" key={item.productId || item.size}>
              <span className="item-icon purple"><Icon name="shirt" /></span>
              <div><b>{item.name} ({item.size})</b><small>ราคา {money(item.price)} / ตัว</small></div>
              <div className="counter cart-counter">
                <button aria-label={`ลดจำนวนไซซ์ ${item.size}`} onClick={() => app.update({ cartItems: d.shirts.map((shirt) => (shirt.productId || shirt.size) === (item.productId || item.size) ? { ...shirt, quantity: Math.max(1, Number(shirt.quantity) - 1) } : shirt) })}>−</button>
                <span>{item.quantity}</span>
                <button aria-label={`เพิ่มจำนวนไซซ์ ${item.size}`} onClick={() => app.update({ cartItems: d.shirts.map((shirt) => (shirt.productId || shirt.size) === (item.productId || item.size) ? { ...shirt, quantity: Math.min(20, Number(shirt.quantity) + 1) } : shirt) })}>+</button>
              </div>
              <b>{money(Number(item.quantity) * item.price)}</b>
              <button className="remove-btn" title="ลบรายการนี้" onClick={() => app.update({ cartItems: d.shirts.filter((shirt) => (shirt.productId || shirt.size) !== (item.productId || item.size)), addShirt: d.shirts.length > 1 })}>×</button>
            </div>
          )) : (
            <p className="muted mini-space">ยังไม่ได้เลือกซื้อเสื้อรุ่นเพิ่มเติม</p>
          )}

          <div className="price-table">
            <div><span>ยอดรวมสินค้า</span><b>{money(d.subtotal)}</b></div>
            <div><span>ค่าธรรมเนียมระบบ (ตัวอย่าง)</span><b>{money(d.fee)}</b></div>
            <div className="price-total"><b>ยอดรวมสุทธิ</b><strong>{money(d.total)}</strong></div>
          </div>
        </section>

        <section className="form-card checkout-next">
          <h2>ช่องทางชำระเงินที่รองรับ</h2>
          <p className="muted">ในขั้นตอนถัดไป คุณจะสามารถเลือกวิธีการชำระเงินแบบจำลองได้</p>
          <div className="payment-mini"><Icon name="qr-code" /> {NBSP} พร้อมเพย์ / Thai QR</div>
          <div className="payment-mini"><Icon name="credit-card" /> {NBSP} บัตรเครดิต / เดบิต (ข้อมูลทดสอบ)</div>
          <div className="payment-mini"><Icon name="landmark" /> {NBSP} โอนผ่านธนาคาร</div>
          <div className="button-row">
            <GoButton to="packages" go={app.go} className="btn-outline">← กลับไปแก้ไขแพ็กเกจ</GoButton>
            <GoButton to="payment" go={app.go} className="btn-primary">ไปหน้าชำระเงิน →</GoButton>
          </div>
        </section>
      </div>
    </div>
  );
}
