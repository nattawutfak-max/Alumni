import { EVENT, PACKAGES } from './config.js';
export function getPackage(state) {
  return PACKAGES.find(p=>p.id===state.selectedPackage) || PACKAGES[0];
}
export function calculateOrder(state) {
  const pkg = getPackage(state);
  const shirtCost = state.addShirt ? Math.max(1, Number(state.shirtQty)||1)*EVENT.shirtPrice : 0;
  return {
    package:pkg, packageCost:pkg.price, shirtCost,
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
    shirtSize:state.addShirt?state.shirtSize:null,
    shirtQty:state.addShirt?state.shirtQty:0,
    ...details,
  };
}
export function generateDemoTicket(order) {
  return {ticketId:'AR-DEMO-'+String(Date.now()).slice(-7),orderId:order.id,name:order.name,packageName:order.package.name,tokens:order.package.tokens,status:'demo',createdAt:new Date().toISOString()};
}
