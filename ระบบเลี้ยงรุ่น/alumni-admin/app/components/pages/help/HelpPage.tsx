"use client";
import { CircleHelp } from "lucide-react";
import type { PageProps } from "../types";
export default function HelpPage(props: PageProps) {
  
  return (
            <>
              <div className="page-title-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-dot" /> ช่วยเหลือ
                  </div>
                  <h1>ศูนย์ช่วยเหลือ</h1>
                  <p>คำแนะนำการใช้งานระบบจัดการงานเลี้ยงรุ่น</p>
                </div>
              </div>
              <section className="help-grid">
                {[
                  [
                    "จัดการผู้เข้าร่วม",
                    "เพิ่ม แก้ไข หรือลบข้อมูลผู้ลงทะเบียน และค้นหาด้วยชื่อ อีเมล หรือสถานะ",
                  ],
                  [
                    "บัตรและแพ็กเกจ",
                    "กำหนดราคา จำนวนบัตร และรายละเอียดของแพ็กเกจที่เปิดจำหน่าย",
                  ],
                  [
                    "สินค้าและโทเคน",
                    "ดูแลสต็อกเสื้อที่ระลึกและกำหนดมูลค่าโทเคนสำหรับใช้ในงาน",
                  ],
                  [
                    "รายงาน",
                    "ส่งออกข้อมูลแต่ละส่วนเป็นไฟล์ CSV เพื่อนำไปเปิดในโปรแกรมตารางคำนวณ",
                  ],
                ].map(([heading, body]) => (
                  <article className="panel help-card" key={heading}>
                    <CircleHelp size={20} />
                    <div>
                      <h3>{heading}</h3>
                      <p>{body}</p>
                    </div>
                  </article>
                ))}
              </section>
            </>
          );
}
