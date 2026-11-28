import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alumni Reunion | ระบบจัดการงานเลี้ยงรุ่น",
  description: "ระบบจัดการงานเลี้ยงรุ่น Alumni Reunion",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
