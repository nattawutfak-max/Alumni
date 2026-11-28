import { EVENT, PACKAGES } from './config.js';
export function getShirtPrice(state, size, productId) {
  const catalog = Array.isArray(state.shirtCatalog) ? state.shirtCatalog : [];
  const match = catalog.find((item) => productId != null && String(item.id) === String(productId))
    || catalog.find((item) => String(item.size).toUpperCase() === String(size).toUpperCase());
  const catalogPrice = match?.price ?? catalog[0]?.price;
  return catalogPrice != null && Number.isFinite(Number(catalogPrice)) ? Number(catalogPrice) : EVENT.shirtPrice;
}
export function getPackage(state) {
  const packages = Array.isArray(state.packages) && state.packages.length ? state.packages : PACKAGES;
  return packages.find(p=>String(p.id)===String(state.selectedPackage)) || packages[0] || PACKAGES[0];
}
export function calculateOrder(state) {
  const pkg = getPackage(state);
  const shirts = (Array.isArray(state.cartItems) ? state.cartItems : (state.addShirt ? [{ size: state.shirtSize, quantity: state.shirtQty }] : []))
    .map((item) => {
      const catalogItem = state.shirtCatalog?.find((product) => String(product.id) === String(item.productId));
      return {
        ...item,
        name: catalogItem?.name || item.name || 'เสื้อรุ่น Alumni Reunion',
        price: getShirtPrice(state, item.size, item.productId),
      };
    });
  const shirtCost = shirts.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0) * item.price, 0);
  return {
    package:pkg, packageCost:pkg.price, shirtCost, shirts,
    subtotal:pkg.price+shirtCost, fee:EVENT.paymentFee,
    total:pkg.price+shirtCost+EVENT.paymentFee,
  };
}
export function newOrder(state) {
  const details=calculateOrder(state);
  return {
    id:'DEMO-'+String(Date.now()).slice(-8),
    createdAt:new Date().toISOString(), status:'pending',
    method:state.method, selectedPackage:details.package.id,
    name:[state.registration.firstName,state.registration.lastName].filter(Boolean).join(' ')||'ผู้เข้าร่วมงานตัวอย่าง',
    email:state.registration.email || state.account?.email || 'demo@alumni.test',
    shirtSize:details.shirts.length === 1 ? details.shirts[0].size : null,
    shirtQty:details.shirts.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    ...details,
  };
}
export function generateDemoTicket(order) {
  return {ticketId:'AR-DEMO-'+String(Date.now()).slice(-7),orderId:order.id,name:order.name,packageName:order.package.name,tokens:order.package.tokens,status:'demo',createdAt:new Date().toISOString()};
}
