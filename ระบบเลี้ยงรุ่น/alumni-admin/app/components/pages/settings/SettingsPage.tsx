"use client";
import { Check } from "lucide-react";
import type { PageProps } from "../types";
export default function SettingsPage(props: PageProps) {
  const { eventName, eventDate, eventVenue, adminName, setEventName, setEventDate, setEventVenue, setAdminName, notify } = props;
  return (
            <>
              <div className="page-title-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-dot" /> ตั้งค่าระบบ
                  </div>
                  <h1>ตั้งค่าระบบ</h1>
                  <p>ปรับรายละเอียดงานและชื่อผู้ดูแลระบบ</p>
                </div>
              </div>
              <form
                key={`${eventName}-${eventDate}-${eventVenue}-${adminName}`}
                className="panel settings-form"
                onSubmit={async (event) => {
                  event.preventDefault()
                  const data = new FormData(event.currentTarget)
                  const settings = {
                    eventName: String(data.get("eventName")),
                    eventDate: String(data.get("eventDate")),
                    venue: String(data.get("venue")),
                    adminName: String(data.get("adminName")),
                  }
                  try {
                    const response = await fetch("/api/settings", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(settings),
                    })
                    if (!response.ok) throw new Error("Could not save settings")
                  } catch {
                    notify("Could not save shared event settings.")
                    return
                  }                  setEventName(settings.eventName)
                  setEventDate(settings.eventDate)
                  setEventVenue(settings.venue)
                  setAdminName(settings.adminName)
                  try {
                    localStorage.setItem(
                      "alumni-settings",
                      JSON.stringify(settings),
                    )
                  } catch {
                    /* เบราว์เซอร์อาจปิดการจัดเก็บข้อมูล */
                  }
                  notify("บันทึกการตั้งค่าแล้ว")
                }}>
                <label>
                  ชื่องาน
                  <input name="eventName" defaultValue={eventName} />
                </label>
                <label>
                  วันที่จัดงาน
                  <input name="eventDate" defaultValue={eventDate} />
                </label>
                <label>
                  Venue
                  <input name="venue" defaultValue={eventVenue} />
                </label>
                <label>
                  ชื่อผู้ดูแลระบบ
                  <input name="adminName" defaultValue={adminName} />
                </label>
                <button className="primary-button" type="submit">
                  <Check size={16} />
                  บันทึกการตั้งค่า
                </button>
                <p className="settings-note">Event details are shared with the user website.</p>
              </form>
            </>
          );
}
