import type { LucideIcon } from "lucide-react";

export function Stat({
  icon: Icon,
  label,
  value,
  unit,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit: string;
  tone: string;
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={21} /></div>
      <div className="stat-info"><span>{label}</span><strong>{value}</strong><small>{unit}</small></div>
      <div className={`stat-watermark ${tone}`}><Icon size={58} /></div>
    </article>
  );
}

export function Status({ value }: { value: string }) {
  const positive = ["ชำระแล้ว", "พร้อมจำหน่าย", "เปิดใช้งาน"].includes(value);
  return <span className={`status ${positive ? "paid" : "pending"}`}><i />{value}</span>;
}
