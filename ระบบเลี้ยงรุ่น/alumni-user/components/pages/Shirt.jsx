import { EVENT, SHIRT_SIZES, money } from '@/lib/config';
import { getShirtPrice } from '@/lib/orders';
import { Icon, GoButton, Steps, NBSP } from '../ui';

// หน้าเลือกเสื้อรุ่น
export default function Shirt({ app }) {
  const { shirtSize, shirtQty } = app.state;
  const cartItems = Array.isArray(app.state.cartItems) ? app.state.cartItems : [];
  const cartCount = cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const products = Array.isArray(app.state.shirtCatalog) && app.state.shirtCatalog.length
    ? app.state.shirtCatalog
    : SHIRT_SIZES.map((size) => ({ id: `default-${size}`, name: 'เสื้อรุ่น Alumni Reunion', size, price: EVENT.shirtPrice, stock: 20 }));
  const productNames = [...new Set(products.map((product) => String(product.name)))];
  const selectedName = productNames.includes(app.state.selectedShirtName) ? app.state.selectedShirtName : productNames[0];
  const productVariants = products.filter((product) => String(product.name) === selectedName);
  const selectedProduct = productVariants.find((product) => String(product.size) === String(shirtSize)) || productVariants[0];
  const selectedSize = String(selectedProduct?.size || shirtSize);
  const shirtPrice = getShirtPrice(app.state, selectedSize, selectedProduct?.id);
  const productImage = typeof selectedProduct?.image === "string" && selectedProduct.image ? selectedProduct.image : "/assets/shirt-crop.jpg";

  return (
    <div className="page-container">
      <div className="page-heading">
        <Steps at="shirt" />
        <h1>เลือกเสื้อรุ่น</h1>
        <p>สามารถเพิ่มเสื้อรุ่นเป็นของที่ระลึกได้ หากไม่ต้องการสามารถข้ามขั้นตอนได้</p>
      </div>

      <section className="shirt-card">
        <div className="shirt-gallery">
          <div className="thumbs"><button className="thumb active" aria-label="ภาพเสื้อด้านหน้า"><Icon name="shirt" /></button></div>
          <div className="shirt-image"><img src={productImage} alt="เสื้อ Alumni Reunion ตัวอย่าง" /></div>
        </div>

        <div className="shirt-info">
          <div className="eyebrow">สินค้าที่ระลึกประจำงาน</div>
          <label className="field-label" htmlFor="shirt-product">เลือกรายการเสื้อ</label>
          <select id="shirt-product" value={selectedName} onChange={(event) => {
            const nextName = event.target.value;
            const firstVariant = products.find((product) => String(product.name) === nextName);
            app.update({ selectedShirtName: nextName, shirtSize: firstVariant?.size || SHIRT_SIZES[0] });
          }}>
            {productNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <h2>{selectedName}</h2>
          <p className="muted">ราคา {money(shirtPrice)} / ตัว • เพิ่มลงตะกร้าเพื่อสั่งซื้อ</p>

          <label className="field-label">เลือกขนาดเสื้อ</label>
          <div className="size-buttons">
            {productVariants.map((product) => (
              <button key={product.id} className={selectedSize === String(product.size) ? 'active' : ''} onClick={() => app.update({ shirtSize: product.size })}>
                {product.size}
              </button>
            ))}
          </div>
          <p className="size-hint">ⓘ กรุณาตรวจสอบขนาดก่อนสั่งซื้อ</p>

          <label className="field-label">จำนวนที่ต้องการ</label>
          <div className="counter">
            <button onClick={() => app.update({ shirtQty: Math.max(1, shirtQty - 1) })}>−</button>
            <span>{shirtQty}</span>
            <button onClick={() => app.update({ shirtQty: Math.min(20, shirtQty + 1) })}>+</button>
          </div>

          <div className="selection-box">
            <Icon name="shirt" /> {NBSP} ขนาดที่เลือก: <b>{selectedSize}</b> · จำนวน {shirtQty} ตัว · ในตะกร้า {cartCount} ตัว
          </div>

          <div className="button-row">
            <GoButton to="packages" go={app.go} className="btn-outline">← ย้อนกลับ</GoButton>
            <button className="btn btn-primary" onClick={() => { app.addShirtToCart(selectedProduct, selectedSize, shirtQty); app.go('cart'); }}>
              เพิ่มเสื้อและไปตะกร้า →
            </button>
          </div>
          {cartCount > 0 && <button className="text-link skip-link" onClick={() => app.go('cart')}>ดูตะกร้า ({cartCount} ตัว)</button>}
          <button className="text-link skip-link" onClick={() => app.go('cart')}>
            ไม่ซื้อเสื้อเพิ่มเติม ข้ามไปตะกร้า
          </button>
        </div>
      </section>
    </div>
  );
}
