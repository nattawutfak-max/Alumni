// เก็บข้อมูลเฉพาะ Demo ใน browser ไม่มีการส่งไป server
const KEY='alumni-reunion-ui-2026-v1';
export const initialState = () => ({
  eventSettings:null,
  page:'home', loggedIn:false, account:null,
  registration:{firstName:'',lastName:'',email:'',phone:'',graduation:'',program:''},
  selectedPackage:'premium', shirtSize:'L', shirtQty:1, addShirt:false, cartItems:[],
  method:'qr', paymentStep:'select', order:null, ticket:null,
});
export function loadState(){
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)||'{}');
    const state = {...initialState(), ...saved};
    if (!Array.isArray(saved.cartItems)) {
      state.cartItems = saved.addShirt ? [{ size: saved.shirtSize || 'L', quantity: Math.max(1, Number(saved.shirtQty) || 1) }] : [];
    }
    state.addShirt = state.cartItems.length > 0;
    return state;
  }
  catch { return initialState(); }
}
export function saveState(state){ localStorage.setItem(KEY,JSON.stringify(state)); }
export function resetState(){ localStorage.removeItem(KEY); }
