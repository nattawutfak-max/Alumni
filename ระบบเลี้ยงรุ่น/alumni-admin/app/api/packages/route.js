import { loadDB, saveDB, readJson } from "@/lib/db"

export const dynamic = "force-dynamic"

const DEFAULT_PACKAGES = [
  {
    id: "standard",
    name: "Standard",
    price: 500,
    tokens: 0,
    quota: 400,
    sold: 0,
    detail: "บัตรเข้างานและกิจกรรมภายในงาน",
    icon: "ticket",
    theme: "standard",
    benefits: ["บัตรเข้าร่วมงาน 1 วัน", "กิจกรรมภายในงาน"],
  },
  {
    id: "plus",
    name: "Plus",
    price: 900,
    tokens: 100,
    quota: 300,
    sold: 0,
    detail: "บัตรเข้างานและคูปองอาหาร 100 Token",
    icon: "star",
    theme: "plus",
    benefits: [
      "บัตรเข้าร่วมงาน 1 วัน",
      "กิจกรรมภายในงาน",
      "คูปองอาหาร 100 Token",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 1500,
    tokens: 300,
    quota: 100,
    sold: 0,
    detail: "บัตรเข้างานและสิทธิประโยชน์พิเศษ",
    icon: "crown",
    theme: "premium",
    benefits: [
      "บัตรเข้าร่วมงาน 1 วัน",
      "กิจกรรมภายในงาน",
      "คูปองอาหาร 400 Token",
      "สิทธิ์เสื้อรุ่น (ตามเงื่อนไขงาน)",
    ],
  },
]

export async function GET() {
  const db = loadDB()
  if (!Array.isArray(db.packages)) {
    db.packages = DEFAULT_PACKAGES
    saveDB(db)
  }
  return Response.json(db.packages)
}

export async function PUT(request) {
  const body = await readJson(request)
  if (!Array.isArray(body.packages) || body.packages.length === 0) {
    return Response.json(
      { error: "ต้องมีแพ็กเกจอย่างน้อย 1 รายการ" },
      { status: 400 },
    )
  }

  const ids = new Set()
  for (const item of body.packages) {
    const id = String(item.id ?? "").trim()
    const name = String(item.name ?? "").trim()
    const price = Number(item.price)
    const tokens = Number(item.tokens ?? 0)
    const quota = Number(item.quota ?? 0)
    const sold = Number(item.sold ?? 0)
    if (!id || !name || ids.has(id))
      return Response.json(
        { error: "ชื่อและรหัสแพ็กเกจต้องไม่ซ้ำและห้ามเว้นว่าง" },
        { status: 400 },
      )
    if (
      ![price, tokens, quota, sold].every(Number.isSafeInteger) ||
      price < 0 ||
      tokens < 0 ||
      quota < 0 ||
      sold < 0 ||
      sold > quota
    ) {
      return Response.json(
        { error: "กรุณาตรวจสอบราคา Token และจำนวนบัตรของแพ็กเกจ" },
        { status: 400 },
      )
    }
    ids.add(id)
  }

  const db = loadDB()
  db.packages = body.packages.map((item) => ({
    ...item,
    id: String(item.id).trim(),
    name: String(item.name).trim(),
    price: Number(item.price),
    tokens: Number(item.tokens ?? 0),
    quota: Number(item.quota ?? 0),
    sold: Number(item.sold ?? 0),
    detail: String(item.detail ?? ""),
  }))
  saveDB(db)
  return Response.json(db.packages)
}
