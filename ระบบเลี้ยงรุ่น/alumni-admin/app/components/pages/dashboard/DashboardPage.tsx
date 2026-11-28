"use client";
import { ArrowDownToLine, ArrowUpRight, CalendarDays, Shirt, Ticket, Users } from "lucide-react";
import { Stat, Status } from "../../PageWidgets";
import type { PageProps } from "../types";
export default function DashboardPage(props: PageProps) {
  const { adminName, eventName, eventDate, participants, sales, shirts, setPage } = props;
  return (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-dot" /> ภาพรวมผู้ดูแลระบบ
                  </div>
                  <h1>
                    สวัสดี, {adminName} <span className="wave">✦</span>
                  </h1>
                  <p>ภาพรวมการจัดการ {eventName}</p>
                </div>
                <button type="button" className="date-button" onClick={() => setPage("settings")}>
                  <CalendarDays size={17} />
                  {eventDate}
                </button>
              </div>
              <section className="event-banner">
                <div className="banner-copy">
                  <span className="banner-tag">กิจกรรมที่กำลังจะมาถึง</span>
                  <h2>{eventName}</h2>
                  <p>กลับมาพบกันอีกครั้ง เติมเต็มความทรงจำที่ดี</p>
                  <div className="banner-date">
                    <CalendarDays size={16} />
                    {eventDate}
                  </div>
                </div>
                <div className="banner-art" aria-hidden="true">
                  <div className="sun" />
                  <div className="cloud cloud-one" />
                  <div className="school">
                    <div className="school-roof" />
                    <div className="school-top">✦</div>
                    <div className="school-body">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <div className="hill hill-one" />
                  <div className="hill hill-two" />
                  <div className="sparkle">✦</div>
                </div>
              </section>
              <div className="section-heading">
                <div>
                  <h2>ภาพรวมระบบ</h2>
                  <p>สรุปข้อมูลสำคัญของงานเลี้ยงรุ่น</p>
                </div>
                <button
                  className="text-button"
                  onClick={() => {
                    setPage("reports")
                  }}>
                  <ArrowDownToLine size={16} /> ดูรายงาน
                </button>
              </div>
              <section className="stats-grid">
                <Stat
                  icon={Users}
                  label="ผู้ลงทะเบียน"
                  value={participants.length.toLocaleString("th-TH")}
                  unit="คน"
                  tone="blue"
                />
                <Stat
                  icon={Ticket}
                  label="ยอดขายบัตร"
                  value={sales.toLocaleString("th-TH")}
                  unit="บาท"
                  tone="pink"
                />
                <Stat
                  icon={Shirt}
                  label="รายการเสื้อ"
                  value={shirts.length.toLocaleString("th-TH")}
                  unit="รายการ"
                  tone="violet"
                />
              </section>
              <section className="panel recent-panel">
                <div className="panel-heading recent-heading">
                  <div>
                    <h3>ผู้ลงทะเบียนล่าสุด</h3>
                    <p>รายการผู้ลงทะเบียนล่าสุดในระบบ</p>
                  </div>
                  <button
                    className="view-all"
                    onClick={() => setPage("participants")}>
                    ดูทั้งหมด <ArrowUpRight size={15} />
                  </button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ชื่อผู้เข้าร่วม</th>
                        <th>แพ็กเกจ</th>
                        <th>วันที่ลงทะเบียน</th>
                        <th>สถานะ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {participants
                        .slice(-4)
                        .reverse()
                        .map((row) => (
                          <tr key={row.id}>
                            <td>{row.name}</td>
                            <td>
                              <span className="package-pill">
                                {row.package}
                              </span>
                            </td>
                            <td>{row.date}</td>
                            <td>
                              <Status value={String(row.status)} />
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          );
}
