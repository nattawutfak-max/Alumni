"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { ArrowDownToLine, Coins, Search, UserRound } from "lucide-react";
import type { Column, PageProps, Row } from "../types";

const userCsvColumns: Column[] = [
  { key: "name", label: "ชื่อผู้ใช้" },
  { key: "email", label: "อีเมล" },
  { key: "phone", label: "เบอร์โทรศัพท์" },
  { key: "generation", label: "รุ่น", type: "number" },
  { key: "code", label: "รหัสผู้ใช้" },
  { key: "tokens", label: "โทเคนคงเหลือ", type: "number" },
  { key: "checkedIn", label: "สถานะเช็กอิน" },
];

export default function TokenTopupPage({ participants, participantLoading, participantError, updateParticipant, notify, exportCsv }: PageProps) {
  const [selectedId, setSelectedId] = useState("");
  const [amount, setAmount] = useState("50");
  const [action, setAction] = useState<"topup" | "spend">("topup");
  const [item, setItem] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = participants.find((person) => String(person.id) === selectedId);
  const matches = useMemo(() => {
    const term = search.trim().toLowerCase();
    return participants.filter((person) => !term || `${person.name} ${person.email} ${person.code}`.toLowerCase().includes(term));
  }, [participants, search]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const count = Number(amount);
    if (!selected || !Number.isSafeInteger(count) || count < 1) {
      notify("กรุณาเลือกผู้ใช้และระบุจำนวนโทเคนตั้งแต่ 1 ขึ้นไป");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(action === "topup" ? `/api/guests/${encodeURIComponent(String(selected.id))}/topup` : "/api/spend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "topup" ? { amount: count } : { code: selected.code, amount: count, item }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(String(result.error ?? (action === "topup" ? "เติมโทเคนไม่สำเร็จ" : "หักโทเคนไม่สำเร็จ")));
      const updated: Row = { ...selected, tokens: Number(action === "topup" ? result.tokens : result.guest?.tokens) };
      updateParticipant(updated);
      notify(`${action === "topup" ? "เติม" : "หัก"} ${count.toLocaleString("th-TH")} โทเคน${action === "spend" && item.trim() ? ` (${item.trim()})` : ""} ${action === "topup" ? "ให้" : "จาก"} ${String(selected.name)} แล้ว`);
      setAmount("50");
      setItem("");
    } catch (error) {
      notify(error instanceof Error ? error.message : "เติมโทเคนไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  return <>
    <div className="page-title-row">
      <div><div className="eyebrow"><span className="eyebrow-dot" /> จัดการผู้ใช้</div><h1>จัดการผู้ใช้และโทเคน</h1><p>เติมหรือหักโทเคน พร้อมค้นหาและส่งออกรายชื่อผู้ใช้</p></div>
      <div className="page-actions"><button className="outline-button" onClick={() => exportCsv(matches, userCsvColumns, "users.csv")} disabled={!matches.length}><ArrowDownToLine size={16} /> ส่งออก CSV</button></div>
    </div>
    {participantError && <p className="data-error">{participantError}</p>}
    <div className="topup-layout">
      <form className="panel topup-form" onSubmit={submit}>
        <div className="topup-icon"><Coins size={23} /></div>
        <h2>จัดการโทเคน</h2><p className="topup-hint">เลือกผู้ใช้ แล้วเติมหรือหักโทเคนจากยอดคงเหลือ</p>
        <div className="topup-actions" role="group" aria-label="เลือกรายการโทเคน">
          <button type="button" className={action === "topup" ? "active" : ""} onClick={() => setAction("topup")}>เติมโทเคน</button>
          <button type="button" className={action === "spend" ? "active" : ""} onClick={() => setAction("spend")}>หักโทเคน</button>
        </div>
        <label>ค้นหาผู้ใช้<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ชื่อ อีเมล หรือรหัสสมาชิก" /></label>
        <label>เลือกผู้ใช้<select required value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
          <option value="">{participantLoading ? "กำลังโหลดรายชื่อ..." : "เลือกผู้เข้าร่วม"}</option>
          {matches.map((person) => <option key={person.id} value={person.id}>{person.name} · {person.code || person.email || person.id} · {Number(person.isCheckedIn) === 1 ? "เช็กอินแล้ว" : "ยังไม่เช็กอิน"}</option>)}
        </select></label>
        {selected && <>
          <div className="topup-checkin"><span className={`checkin-badge ${Number(selected.isCheckedIn) === 1 ? "checked-in" : "not-checked-in"}`}><i />{Number(selected.isCheckedIn) === 1 ? "เช็กอินแล้ว" : "ยังไม่เช็กอิน"}</span></div>
          <div className="topup-balance"><span>ยอดปัจจุบัน</span><strong>{Number(selected.tokens ?? 0).toLocaleString("th-TH")} <small>โทเคน</small></strong></div>
        </>}
        <label>จำนวนโทเคนที่ต้องการ{action === "topup" ? "เพิ่ม" : "หัก"}<input type="number" min="1" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
        {action === "spend" && <label>รายการที่ใช้ (ไม่บังคับ)<input value={item} maxLength={60} onChange={(event) => setItem(event.target.value)} placeholder="เช่น อาหาร หรือเครื่องดื่ม" /></label>}
        {selected && Number(amount) > 0 && <div className="topup-result">ยอดหลัง{action === "topup" ? "เติม" : "หัก"} <strong>{(Number(selected.tokens ?? 0) + (action === "topup" ? Number(amount || 0) : -Number(amount || 0))).toLocaleString("th-TH")} โทเคน</strong></div>}
        {action === "spend" && <p className="topup-hint">การหักโทเคนใช้ได้เมื่อผู้ใช้เช็กอินแล้ว และยอดคงเหลือต้องเพียงพอ</p>}
        <button className="primary-button" type="submit" disabled={saving || participantLoading || !selected || (action === "spend" && (Number(amount) > Number(selected?.tokens ?? 0) || Number(selected?.isCheckedIn) !== 1))}>{saving ? "กำลังบันทึก..." : `ยืนยันการ${action === "topup" ? "เติม" : "หัก"}โทเคน`}</button>
      </form>
      <section className="panel topup-list"><div className="topup-list-heading"><div><h2>ผู้เข้าร่วมงาน</h2><p>{participants.length.toLocaleString("th-TH")} บัญชี</p></div><UserRound size={20} /></div>
        <div className="topup-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาผู้ใช้" /></div>
        <div className="topup-people">{matches.map((person) => <button type="button" className={`topup-person ${selectedId === String(person.id) ? "selected" : ""}`} key={person.id} onClick={() => setSelectedId(String(person.id))}><span className="topup-avatar">{String(person.name || "?").slice(0, 1)}</span><span className="topup-person-copy"><strong>{person.name}</strong><small>{person.code || person.email || "ไม่มีรหัส"}</small><span className={`checkin-badge compact ${Number(person.isCheckedIn) === 1 ? "checked-in" : "not-checked-in"}`}><i />{Number(person.isCheckedIn) === 1 ? "เช็กอินแล้ว" : "ยังไม่เช็กอิน"}</span></span><b>{Number(person.tokens ?? 0).toLocaleString("th-TH")} <small>โทเคน</small></b></button>)}
          {!matches.length && <div className="empty-state">{participantLoading ? "กำลังโหลดรายชื่อ..." : "ไม่พบผู้ใช้"}</div>}</div>
      </section>
    </div>
  </>;
}
