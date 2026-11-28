"use client";
import { ArrowDownToLine, Pencil, Plus, Trash2 } from "lucide-react";
import { Status } from "../../PageWidgets";
import type { PageProps } from "../types";
export default function RecordsPage(props: PageProps) {
  const { page, config, filtered, exportCsv, setDialog, deleteRow, participantError, participantLoading, rowsByPage } = props;
  return (
            <>
              <div className="page-title-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-dot" /> จัดการข้อมูล
                  </div>
                  <h1>{config[page].title}</h1>
                  <p>{config[page].subtitle}</p>
                </div>
                <div className="page-actions">
                  <button
                    className="outline-button"
                    onClick={() =>
                      exportCsv(filtered, config[page].columns, `${page}.csv`)
                    }>
                    <ArrowDownToLine size={16} />
                    ส่งออก CSV
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => setDialog("new")}>
                    <Plus size={17} />
                    เพิ่มรายการ
                  </button>
                </div>
              </div>
              {page === "participants" && participantError && <p className="data-error">{participantError} — ตรวจสอบว่าเซิร์ฟเวอร์กำลังทำงานอยู่</p>}
              <section className="panel data-panel">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {config[page].columns.map((col) => (
                          <th key={col.key}>{col.label}</th>
                        ))}
                        <th>จัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((row) => (
                        <tr key={row.id}>
                          {config[page].columns.map((col) => (
                            <td key={col.key}>
                              {col.key === "status" ? (
                                <Status value={String(row[col.key])} />
                              ) : col.key === "price" || col.key === "value" ? (
                                `${Number(row[col.key]).toLocaleString("th-TH")} บาท`
                              ) : (
                                String(row[col.key] ?? "—")
                              )}
                            </td>
                          ))}
                          <td>
                            <div className="row-actions">
                              <button
                                aria-label="แก้ไข"
                                onClick={() => setDialog(row)}>
                                <Pencil size={16} />
                              </button>
                              <button
                                aria-label="ลบ"
                                onClick={() => {
                                  if (window.confirm("ยืนยันการลบรายการนี้หรือไม่?")) void deleteRow(page, row.id)
                                }}>
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtered.length === 0 && (
                    <div className="empty-state">{page === "participants" && participantLoading ? "กำลังโหลดข้อมูลผู้ร่วมงาน..." : "ไม่พบข้อมูล"}</div>
                  )}
                </div>
                <div className="table-foot">
                  แสดง {filtered.length} จาก {rowsByPage[page].length} รายการ
                </div>
              </section>
            </>
          );
}
