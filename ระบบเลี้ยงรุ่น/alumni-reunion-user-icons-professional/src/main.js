import {loadState,saveState,resetState} from './storage.js';
import {renderPage,shell} from './pages.js';
import {newOrder,generateDemoTicket} from './orders.js';
import {DEMO_MODE} from './api.js';

let state=loadState();
const app=document.querySelector('#app');
const toast=document.querySelector('#toast');
let toastTimeout;

function notify(message){toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toast.classList.remove('visible'),3500);}
function render(){app.innerHTML=shell(state,renderPage(state));saveState(state);window.scrollTo({top:0,behavior:'instant'});}
function navigate(page){state.page=page;if(page==='payment')state.paymentStep='select';render();}
function loginDemo(){state.loggedIn=true;state.account={email:'demo@alumni.test'};notify('เข้าสู่ระบบทดลองสำเร็จ');navigate('register');}
function finishDemoPayment(){
 if(!DEMO_MODE)return notify('ต้องเชื่อม Payment Gateway จริงก่อน');
 if(!state.order)state.order=newOrder(state);
 state.order.status='demo_paid';
 state.ticket=generateDemoTicket(state.order);
 notify('ชำระเงินจำลองสำเร็จและสร้างบัตรแล้ว');navigate('success');
}

app.addEventListener('click',event=>{
 const el=event.target.closest('button');if(!el)return;
 if(el.id==='mobile-menu-toggle'){document.querySelector('#mobile-menu')?.classList.toggle('open');return;}
 if(el.dataset.go){navigate(el.dataset.go);return;}
 if(el.dataset.package){state.selectedPackage=el.dataset.package;render();return;}
 if(el.dataset.size){state.shirtSize=el.dataset.size;render();return;}
 if(el.dataset.method){state.method=el.dataset.method;state.paymentStep='select';render();return;}
 switch(el.dataset.action){
 case 'demo-login':loginDemo();break;
 case 'fill-register':
  state.registration={firstName:'อรชา',lastName:'สุริยะกะมล',email:'oracha@example.com',phone:'089-123-4567',graduation:'รุ่น 47',program:'วิทยาการคอมพิวเตอร์'};
  notify('เติมข้อมูลตัวอย่างให้แล้ว');
  render();
  break;
 case 'logout':state.loggedIn=false;state.account=null;navigate('home');break;
 case 'show-password':{const field=app.querySelector('input[name="password"]');if(field)field.type=field.type==='password'?'text':'password';break;}
 case 'forgot':notify('ระบบรีเซ็ตรหัสผ่านจริงจะเชื่อม Backend ภายหลัง — ใช้ Demo Login ไปก่อนได้');break;
 case 'qty-minus':state.shirtQty=Math.max(1,state.shirtQty-1);render();break;
 case 'qty-plus':state.shirtQty=Math.min(20,state.shirtQty+1);render();break;
 case 'add-shirt':state.addShirt=true;navigate('cart');break;
 case 'skip-shirt':state.addShirt=false;navigate('cart');break;
 case 'remove-shirt':state.addShirt=false;render();break;
 case 'start-payment':state.order=newOrder(state);state.paymentStep='confirm';render();break;
 case 'back-payment':state.paymentStep='select';render();break;
 case 'confirm-payment':finishDemoPayment();break;
 case 'print-ticket':window.print();break;
 }
});

app.addEventListener('submit',event=>{
 event.preventDefault();const form=event.target;
 if(form.id==='login-form'){
  const fields=new FormData(form);const email=String(fields.get('email')||'').trim();
  state.loggedIn=true;state.account={email};notify('เข้าสู่ระบบตัวอย่างแล้ว (ยังไม่ตรวจสอบบัญชีจริง)');navigate('register');
 } else if(form.id==='register-form'){
  const d=new FormData(form);
  const password=String(d.get('password')||'').trim();
  const confirmPassword=String(d.get('confirmPassword')||'').trim();
  if(password.length<4){ notify('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'); return; }
  if(password!==confirmPassword){ notify('ยืนยันรหัสผ่านไม่ตรงกัน'); return; }
  state.registration={firstName:String(d.get('firstName')||''),lastName:String(d.get('lastName')||''),email:String(d.get('email')||''),phone:String(d.get('phone')||''),graduation:String(d.get('graduation')||''),program:String(d.get('program')||'')};
  state.loggedIn=true;
  state.account={email:state.registration.email};
  notify('ลงทะเบียนสำเร็จ (ข้อมูลถูกบันทึกไว้ในเบราว์เซอร์)');
  navigate('packages');
 } else if(form.id==='card-form'){
  const d=new FormData(form);
  const number=String(d.get('number')||'').replace(/\s|-/g,'');
  const expiry=String(d.get('expiry')||'').trim();const cvv=String(d.get('cvv')||'').trim();
  if(number!=='4242424242424242'||expiry!=='12/30'||cvv!=='123'){
   notify('กรุณาใช้ข้อมูลบัตรทดสอบ 4242 4242 4242 4242 / 12/30 / 123');return;
  }
  finishDemoPayment();
 }
});
render();
