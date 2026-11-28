'use client';

import { useEffect, useRef, useState } from 'react';
import { loadState, saveState } from '@/lib/storage';
import { newOrder, generateDemoTicket } from '@/lib/orders';
import { DEMO_MODE } from '@/lib/api';
import Shell from '@/components/Shell';
import Landing from '@/components/pages/Landing';
import Login from '@/components/pages/Login';
import Register from '@/components/pages/Register';
import Packages from '@/components/pages/Packages';
import Shirt from '@/components/pages/Shirt';
import Cart from '@/components/pages/Cart';
import Payment from '@/components/pages/Payment';
import Success from '@/components/pages/Success';
import Ticket from '@/components/pages/Ticket';
import Wallet from '@/components/pages/Wallet';

// รายชื่อหน้าทั้งหมด: ชื่อหน้า → คอมโพเนนต์
const PAGES = {
  home: Landing,
  login: Login,
  register: Register,
  packages: Packages,
  shirt: Shirt,
  cart: Cart,
  payment: Payment,
  success: Success,
  ticket: Ticket,
  wallet: Wallet,
};

export default function UserApp() {
  // state = ข้อมูลทั้งหมดของผู้ใช้ (หน้าที่เปิดอยู่, การลงทะเบียน, แพ็กเกจ, เสื้อ, คำสั่งซื้อ, บัตร)
  // เริ่มเป็น null แล้วค่อยโหลดจาก localStorage หลังเปิดหน้าในเบราว์เซอร์
  const [state, setState] = useState(null);
  const [toast, setToast] = useState({ text: '', visible: false });
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const toastTimer = useRef(null);
  const stateLoaded = state !== null;

  // โหลดข้อมูลที่เคยบันทึกไว้
  useEffect(() => {
    setState(loadState());
    return () => clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    if (!stateLoaded) return;
    let cancelled = false;
    const refreshEventSettings = async () => {
      try {
        const response = await fetch('/api/event-settings', { cache: 'no-store' });
        if (!response.ok) return;
        const eventSettings = await response.json();
        if (!cancelled) setState((current) => current ? { ...current, eventSettings } : current);
      } catch {
        // Keep the built-in event details while the admin service is offline.
      }
    };
    void refreshEventSettings();
    const timer = window.setInterval(refreshEventSettings, 10000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [stateLoaded]);
  useEffect(() => {
    const ticket = state?.ticket;
    const email = state?.account?.email || state?.registration?.email || state?.order?.email || ticket?.email;
    const code = ticket?.ticketId;
    if (!stateLoaded || !email || !code || !['ticket', 'wallet'].includes(state.page)) return;

    let cancelled = false;
    const refreshTicket = async () => {
      try {
        const query = new URLSearchParams({ email, code });
        const response = await fetch(`/api/registration?${query}`, { cache: 'no-store' });
        if (!response.ok) return;
        const guest = await response.json();
        if (cancelled) return;
        setState((current) => current ? {
          ...current,
          ticket: {
            ...current.ticket,
            ticketId: guest.code,
            guestId: guest.id,
            name: guest.name,
            tokens: Number(guest.tokens) || 0,
            packageName: guest.package || current.ticket?.packageName,
            status: guest.paymentStatus,
            checkedIn: guest.checkedIn,
            checkedInAt: guest.checkedInAt,
            email: guest.email,
          },
        } : current);
      } catch {
        // Keep the last displayed ticket while the admin service is offline.
      }
    };

    void refreshTicket();
    const timer = window.setInterval(refreshTicket, 10000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [stateLoaded, state?.page, state?.ticket?.ticketId, state?.ticket?.email, state?.account?.email, state?.registration?.email, state?.order?.email]);
  useEffect(() => {
    if (!stateLoaded) return;
    let cancelled = false;
    const refreshPackages = async () => {
      try {
        const response = await fetch('/api/packages', { cache: 'no-store' });
        if (!response.ok) return;
        const packages = await response.json();
        if (!cancelled && Array.isArray(packages) && packages.length) {
          setState((current) => current ? { ...current, packages } : current);
        }
      } catch {
        // Keep the built-in package list available when the admin service is offline.
      }
    };
    const refreshShirts = async () => {
      try {
        const response = await fetch('/api/shirts', { cache: 'no-store' });
        if (!response.ok) return;
        const shirtCatalog = await response.json();
        if (!cancelled && Array.isArray(shirtCatalog)) {
          setState((current) => current ? { ...current, shirtCatalog } : current);
        }
      } catch {
        // Keep the built-in shirt price available when the admin service is offline.
      }
    };
    void refreshPackages();
    void refreshShirts();
    const timer = window.setInterval(() => { void refreshPackages(); void refreshShirts(); }, 15000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [stateLoaded]);

  // บันทึกข้อมูลทุกครั้งที่มีการเปลี่ยนแปลง
  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  // เปลี่ยนหน้าแล้วเลื่อนขึ้นบนสุด
  const page = state?.page;
  const step = state?.paymentStep;
  useEffect(() => {
    if (page) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page, step]);

  if (!state) return null;

  // ฟังก์ชันที่ส่งให้ทุกหน้าใช้งาน
  const app = {
    state,

    // แก้ข้อมูลบางส่วน เช่น app.update({ shirtSize: 'XL' })
    update(patch) {
      setState((s) => ({ ...s, ...patch }));
    },

    addShirtToCart(product, size, quantity) {
      setState((s) => {
        const currentItems = Array.isArray(s.cartItems) ? s.cartItems : [];
        const productId = String(product.id);
        const existing = currentItems.find((item) => String(item.productId ?? '') === productId);
        const cartItems = existing
          ? currentItems.map((item) => String(item.productId ?? '') === productId ? { ...item, quantity: Math.min(20, Number(item.quantity || 0) + quantity) } : item)
          : [...currentItems, { productId, name: product.name, size, quantity: Math.min(20, quantity) }];
        return { ...s, cartItems, addShirt: cartItems.length > 0 };
      });
      app.notify(`เพิ่มเสื้อไซซ์ ${size} ลงตะกร้าแล้ว`);
    },

    // ไปหน้าอื่น เช่น app.go('cart') หรือ app.go('cart', { addShirt: true })
    go(to, patch = {}) {
      setState((s) => ({
        ...s,
        ...patch,
        page: to,
        ...(to === 'payment' ? { paymentStep: 'select' } : {}),
      }));
    },

    // แสดงข้อความแจ้งเตือนมุมจอ 3.5 วินาที
    notify(message) {
      setToast({ text: message, visible: true });
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3500);
    },

    // เข้าสู่ระบบแบบจำลอง แล้วไปหน้าลงทะเบียน
    login(email, message) {
      app.notify(message);
      app.go('register', { loggedIn: true, account: { email } });
    },

    logout() {
      app.go('home', { loggedIn: false, account: null });
    },

    // ยืนยันการชำระเงินจำลอง → สร้างบัตร → ไปหน้าสำเร็จ
    async finishPayment() {
      if (!DEMO_MODE) return app.notify('ต้องเชื่อม Payment Gateway จริงก่อน');
      if (paymentProcessing) return;
      setPaymentProcessing(true);
      try {
        const current = state;
        const previousOrder = current.order || newOrder(current);
        const order = {
          ...previousOrder,
          ...newOrder(current),
          id: previousOrder.id,
          createdAt: previousOrder.createdAt,
          status: 'demo_paid',
        };
        const generation = Number(String(current.registration.graduation || '').match(/\d+/)?.[0]) || 63;
        const response = await fetch('/api/registration', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: order.name,
            email: order.email,
            phone: current.registration.phone,
            generation,
            package: order.package.name,
            packagePrice: order.packageCost,
            tokens: order.package.tokens,
            status: 'ชำระแล้ว',
            orderId: order.id,
          }),
        });
        const guest = await response.json();
        if (!response.ok) throw new Error(guest.error || 'บันทึกข้อมูลผู้ร่วมงานไม่สำเร็จ');
        const ticket = { ...generateDemoTicket(order), ticketId: guest.code, guestId: guest.id, tokens: guest.tokens, email: guest.email || order.email, packageName: guest.package || order.package.name, status: guest.paymentStatus || guest.status };
        setState((s) => ({ ...s, order, ticket, page: 'success' }));
        app.notify('บันทึกผู้ร่วมงานแล้ว ใช้ QR บนบัตรเช็กอินที่ KIOSK ได้');
      } catch (error) {
        app.notify(error instanceof Error ? error.message : 'เชื่อมต่อระบบผู้ร่วมงานไม่สำเร็จ');
      } finally {
        setPaymentProcessing(false);
      }
    },
    paymentProcessing,
  };

  const CurrentPage = PAGES[state.page] || Landing;

  return (
    <>
      <Shell state={state} go={app.go} logout={app.logout}>
        <CurrentPage app={app} />
      </Shell>
      <div id="toast" className={toast.visible ? 'visible' : ''} role="status" aria-live="polite">{toast.text}</div>
    </>
  );
}
