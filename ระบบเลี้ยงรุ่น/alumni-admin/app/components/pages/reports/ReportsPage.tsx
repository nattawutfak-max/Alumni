"use client";
import { ArrowDownToLine, Check, Ticket, Users } from "lucide-react";
import { Stat } from "../../PageWidgets";
import type { PageProps } from "../types";
export default function ReportsPage(props: PageProps) {
  const { participants, paid, sales, config, rowsByPage, exportCsv } = props;
  return (
            <>
              <div className="page-title-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-dot" /> ภาพรวมข้อมูล
                  </div>
                  <h1>รายงาน</h1>
                  <p>สรุปข้อมูลการลงทะเบียนและสินค้า พร้อมส่งออกเป็นไฟล์ CSV</p>
                </div>
              </div>
              <section className="stats-grid report-stats">
                <Stat
                  icon={Users}
                  label="ผู้ลงทะเบียนทั้งหมด"
                  value={participants.length.toLocaleString("th-TH")}
                  unit="คน"
                  tone="blue"
                />
                <Stat
                  icon={Check}
                  label="ชำระเงินแล้ว"
                  value={paid.toLocaleString("th-TH")}
                  unit="คน"
                  tone="violet"
                />
                <Stat
                  icon={Ticket}
                  label="ยอดขายโดยประมาณ"
                  value={sales.toLocaleString("th-TH")}
                  unit="บาท"
                  tone="pink"
                />
              </section>
              <section className="panel report-panel">
                <h3>ส่งออกรายงาน</h3>
                <p>
                  ดาวน์โหลดข้อมูลปัจจุบันเป็นไฟล์ CSV
                  เปิดได้ด้วยโปรแกรมตารางคำนวณ
                </p>
                <div className="report-actions">
                  {["participants", "packages", "shirts"].filter((key) => config[key]).map(
                    (key) => (
                      <button
                        key={key}
                        className="outline-button"
                        onClick={() =>
                          exportCsv(
                            rowsByPage[key],
                            config[key].columns,
                            `${key}-report.csv`,
                          )
                        }>
                        <ArrowDownToLine size={16} />
                        {config[key].title}
                      </button>
                    ),
                  )}
                </div>
              </section>
            </>
          );
}
