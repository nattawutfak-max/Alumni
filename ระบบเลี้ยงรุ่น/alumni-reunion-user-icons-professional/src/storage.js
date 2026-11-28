// เก็บข้อมูลเฉพาะ Demo ใน browser ไม่มีการส่งไป server
const KEY='alumni-reunion-ui-2026-v1';
export const initialState = () => ({
  page:'home', loggedIn:false, account:null,
  registration:{firstName:'',lastName:'',email:'',phone:'',graduation:'',program:''},
  selectedPackage:'premium', shirtSize:'L', shirtQty:1, addShirt:false,
  method:'qr', paymentStep:'select', order:null, ticket:null,
});
export function loadState(){
  try { return {...initialState(), ...JSON.parse(localStorage.getItem(KEY)||'{}')}; }
  catch { return initialState(); }
}
export function saveState(state){ localStorage.setItem(KEY,JSON.stringify(state)); }
export function resetState(){ localStorage.removeItem(KEY); }
