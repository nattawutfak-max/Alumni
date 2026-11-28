"use client"

import DashboardPage from "./components/pages/dashboard/DashboardPage"
import RecordsPage from "./components/pages/management/ManagementPage"
import ReportsPage from "./components/pages/reports/ReportsPage"
import SettingsPage from "./components/pages/settings/SettingsPage"
import HelpPage from "./components/pages/help/HelpPage"
import TokenTopupPage from "./components/pages/tokens/TokenTopupPage"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Coins,
  FileText,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Shirt,
  Ticket,
  Users,
  X,
  GraduationCap,
  Home,
} from "lucide-react"

type Row = { id: number | string; [key: string]: string | number }
type PageKey =
  | "dashboard"
  | "participants"
  | "packages"
  | "shirts"
  | "topup"
  | "reports"
  | "settings"
  | "help"
type Column = {
  key: string
  label: string
  type?: "text" | "email" | "number" | "select"
  options?: string[]
}

const nav: { key: PageKey; label: string; icon: typeof Users }[] = [
  { key: "dashboard", label: "แดชบอร์ด", icon: LayoutDashboard },
  { key: "participants", label: "ผู้เข้าร่วมงาน", icon: Users },
  { key: "packages", label: "บัตรและแพ็กเกจ", icon: Ticket },
  { key: "shirts", label: "เสื้อที่ระลึก", icon: Shirt },
  { key: "reports", label: "รายงาน", icon: FileText },
  { key: "topup", label: "จัดการโทเคนผู้ใช้", icon: Coins },
  { key: "settings", label: "ตั้งค่าระบบ", icon: Settings },
  { key: "help", label: "ช่วยเหลือ", icon: CircleHelp },
]

const defaults: Record<string, Row[]> = {
  participants: [
    {
      id: 1,
      name: "กิตติพงษ์ ใจดี",
      email: "kittipong@email.com",
      phone: "081-234-5678",
      package: "VIP",
      date: "15 มี.ค. 2568",
      status: "ชำระแล้ว",
    },
    {
      id: 2,
      name: "พิมพ์ชนก แสงทอง",
      email: "pimchanok@email.com",
      phone: "089-345-6789",
      package: "ทั่วไป",
      date: "15 มี.ค. 2568",
      status: "ชำระแล้ว",
    },
    {
      id: 3,
      name: "ธนกร วัฒนกุล",
      email: "thanakorn@email.com",
      phone: "086-456-7890",
      package: "ทั่วไป",
      date: "14 มี.ค. 2568",
      status: "รอตรวจสอบ",
    },
    {
      id: 4,
      name: "ณัฐชา สุขใจ",
      email: "natcha@email.com",
      phone: "082-567-8901",
      package: "VIP",
      date: "14 มี.ค. 2568",
      status: "ชำระแล้ว",
    },
  ],
  packages: [
    {
      id: 1,
      name: "บัตรทั่วไป",
      price: 1200,
      quota: 400,
      sold: 224,
      detail: "เข้างานและรับประทานอาหาร",
    },
    {
      id: 2,
      name: "บัตร VIP",
      price: 2500,
      quota: 100,
      sold: 88,
      detail: "ที่นั่งพิเศษ ของที่ระลึก และเข้างาน",
    },
  ],
  shirts: [
    {
      id: 1,
      name: "เสื้อรุ่นสีกรมท่า",
      size: "M",
      price: 450,
      stock: 35,
      status: "พร้อมจำหน่าย",
    },
    {
      id: 2,
      name: "เสื้อรุ่นสีกรมท่า",
      size: "L",
      price: 450,
      stock: 42,
      status: "พร้อมจำหน่าย",
    },
    {
      id: 3,
      name: "เสื้อรุ่นสีขาว",
      size: "XL",
      price: 450,
      stock: 8,
      status: "สินค้าใกล้หมด",
    },
  ],
}

const config: Record<
  string,
  { title: string; subtitle: string; columns: Column[] }
> = {
  participants: {
    title: "ผู้เข้าร่วมงาน",
    subtitle: "จัดการข้อมูลผู้ลงทะเบียนและสถานะการชำระเงิน",
    columns: [
      { key: "name", label: "ชื่อ-นามสกุล" },
      { key: "email", label: "อีเมล", type: "email" },
      { key: "phone", label: "เบอร์โทรศัพท์" },
      { key: "code", label: "เลขบัตร" },
      { key: "generation", label: "รุ่น", type: "number" },
      {
        key: "package",
        label: "แพ็กเกจ",
        type: "select",
        options: ["Standard", "Plus", "Premuim"],
      },
      { key: "date", label: "วันที่ลงทะเบียน" },
      { key: "tokens", label: "โทเคน", type: "number" },
      {
        key: "status",
        label: "สถานะ",
        type: "select",
        options: ["เช็คอินแล้ว", "ยังไม่เช็คอิน", "ยกเลิก"],
      },
    ],
  },
  packages: {
    title: "บัตรและแพ็กเกจ",
    subtitle: "ตั้งราคา จำนวนบัตร และรายละเอียดของแต่ละแพ็กเกจ",
    columns: [
      { key: "name", label: "ชื่อแพ็กเกจ" },
      { key: "price", label: "ราคา (บาท)", type: "number" },
      { key: "quota", label: "จำนวนทั้งหมด", type: "number" },
      { key: "sold", label: "จำหน่ายแล้ว", type: "number" },
      { key: "detail", label: "รายละเอียด" },
    ],
  },
  shirts: {
    title: "เสื้อที่ระลึก",
    subtitle: "จัดการรายการสินค้า ไซซ์ ราคา และสต็อก",
    columns: [
      { key: "name", label: "สินค้า" },
      {
        key: "size",
        label: "ไซซ์",
        type: "select",
        options: ["S", "M", "L", "XL", "2XL"],
      },
      { key: "price", label: "ราคา (บาท)", type: "number" },
      { key: "stock", label: "คงเหลือ", type: "number" },
      {
        key: "status",
        label: "สถานะ",
        type: "select",
        options: ["พร้อมจำหน่าย", "สินค้าใกล้หมด", "หมด"],
      },
    ],
  },
}

function imageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () =>
      reject(reader.error ?? new Error("Could not read image"))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error("Unsupported image"))
      image.onload = () => {
        const maxDimension = 1000
        const scale = Math.min(
          1,
          maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
        )
        const canvas = document.createElement("canvas")
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext("2d")
        if (!context) return reject(new Error("Could not process image"))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
function useStoredRows(key: string) {
  const [rows, setRows] = useState<Row[]>(defaults[key] ?? [])
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`alumni-${key}`)
      if (saved) setRows(JSON.parse(saved))
    } catch {
      /* ใช้ข้อมูลเริ่มต้นเมื่อข้อมูลเดิมอ่านไม่ได้ */
    }
  }, [key])
  const save = useCallback(
    (next: Row[]) => {
      setRows(next)
      try {
        localStorage.setItem(`alumni-${key}`, JSON.stringify(next))
      } catch {
        /* เบราว์เซอร์อาจปิดการจัดเก็บข้อมูล */
      }
    },
    [key],
  )
  return [rows, save] as const
}

function guestToRow(guest: Record<string, unknown>): Row {
  const createdAt = String(guest.createdAt ?? "")
  return {
    id: String(guest.id),
    name: String(guest.name ?? ""),
    email: String(guest.email ?? ""),
    phone: String(guest.phone ?? ""),
    generation: Number(guest.generation ?? 63),
    package: String(guest.package ?? "ทั่วไป"),
    packagePrice: guest.packagePrice == null ? "" : Number(guest.packagePrice),
    date: String(
      guest.date ??
        (createdAt ? new Date(createdAt).toLocaleDateString("th-TH") : ""),
    ),
    tokens: Number(guest.tokens ?? 0),
    status: String(guest.paymentStatus ?? "รอตรวจสอบ"),
    code: String(guest.code ?? ""),
    isCheckedIn: guest.checkedIn ? 1 : 0,
    checkedIn: guest.checkedIn ? "เช็กอินแล้ว" : "ยังไม่เช็กอิน",
  }
}

function saveLocalParticipants(rows: Row[]) {
  localStorage.setItem("alumni-participants", JSON.stringify(rows))
}

export default function AdminDashboard() {
  const [page, setPage] = useState<PageKey>("dashboard")
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [dialog, setDialog] = useState<Row | "new" | null>(null)
  const [toast, setToast] = useState("")
  const [participants, setParticipantsState] = useState<Row[]>([])
  const setParticipants = useCallback((next: Row[] | ((current: Row[]) => Row[])) => {
    setParticipantsState((current) => {
      const rows = typeof next === "function" ? next(current) : next
      try { saveLocalParticipants(rows) } catch { /* browser storage unavailable */ }
      return rows
    })
  }, [])
  const [packages, savePackages] = useStoredRows("packages")
  const [shirts, saveShirts] = useStoredRows("shirts")
  const [tokens, saveTokens] = useStoredRows("tokens")
  const [eventName, setEventName] = useState("งานเลี้ยงรุ่น โรงเรียนสงค์วิทยา")
  const [eventDate, setEventDate] = useState("15 มีนาคม 2570")
  const [adminName, setAdminName] = useState("ผู้ดูแลระบบ")
  const [eventVenue, setEventVenue] = useState("")
  const [participantError, setParticipantError] = useState("")
  const [participantLoading, setParticipantLoading] = useState(true)
  const pageKeys: PageKey[] = [
    "dashboard",
    "participants",
    "packages",
    "shirts",
    "topup",
    "reports",
    "settings",
    "help",
  ]
  const pageFromHash = () => {
    const key = window.location.hash.slice(1)
    return pageKeys.includes(key as PageKey) ? (key as PageKey) : "dashboard"
  }
  const navigateToPage = (nextPage: PageKey) => {
    setPage(nextPage)
    if (window.location.hash !== `#${nextPage}`) {
      window.history.pushState(null, "", `#${nextPage}`)
    }
  }
  useEffect(() => {
    const syncPageFromUrl = () => setPage(pageFromHash())
    syncPageFromUrl()
    window.addEventListener("hashchange", syncPageFromUrl)
    window.addEventListener("popstate", syncPageFromUrl)
    return () => {
      window.removeEventListener("hashchange", syncPageFromUrl)
      window.removeEventListener("popstate", syncPageFromUrl)
    }
  }, [])
  useEffect(() => {
    let cancelled = false
    fetch("/api/packages", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("โหลดแพ็กเกจไม่สำเร็จ")
        return response.json() as Promise<Row[]>
      })
      .then((savedPackages) => {
        if (!cancelled && savedPackages.length) savePackages(savedPackages)
      })
      .catch(() => {
        /* ใช้ข้อมูลในเบราว์เซอร์ได้หาก API ยังไม่พร้อม */
      })
    return () => {
      cancelled = true
    }
  }, [savePackages])
  useEffect(() => {
    let cancelled = false
    const loadShirts = async () => {
      try {
        const response = await fetch("/api/shirts", { cache: "no-store" })
        if (!response.ok) throw new Error("โหลดรายการเสื้อไม่สำเร็จ")
        const serverShirts = (await response.json()) as Row[]
        if (cancelled) return
        const alreadyMigrated =
          localStorage.getItem("alumni-shirts-api-migrated") === "1"
        const legacyValue = localStorage.getItem("alumni-shirts")
        if (!alreadyMigrated && legacyValue) {
          const legacyShirts = JSON.parse(legacyValue) as Row[]
          const saveResponse = await fetch("/api/shirts", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ shirts: legacyShirts }),
          })
          if (saveResponse.ok) {
            const migratedShirts = (await saveResponse.json()) as Row[]
            if (!cancelled) saveShirts(migratedShirts)
            localStorage.setItem("alumni-shirts-api-migrated", "1")
            return
          }
        }
        if (!cancelled) saveShirts(serverShirts)
        localStorage.setItem("alumni-shirts-api-migrated", "1")
      } catch {
        /* ใช้รายการเสื้อที่บันทึกในเบราว์เซอร์ได้หาก API ยังไม่พร้อม */
      }
    }
    void loadShirts()
    return () => {
      cancelled = true
    }
  }, [saveShirts])
  useEffect(() => {
    let cancelled = false
    const loadParticipants = async () => {
      try {
        const response = await fetch("/api/guests", { cache: "no-store" })
        if (!response.ok) throw new Error("โหลดข้อมูลผู้ร่วมงานไม่สำเร็จ")
        const guests = (await response.json()) as Record<string, unknown>[]
        const rows = guests.map(guestToRow)
        if (!cancelled) setParticipants(rows)
        if (!cancelled) {
          setParticipantError("")
          setParticipantLoading(false)
        }
      } catch (error) {
        if (!cancelled) {
          setParticipantError(
            error instanceof Error
              ? error.message
              : "เชื่อมต่อข้อมูลผู้ร่วมงานไม่ได้",
          )
          setParticipantLoading(false)
        }
      }
    }
    void loadParticipants()
    const timer = window.setInterval(loadParticipants, 3000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [setParticipants])
  useEffect(() => {
    const syncParticipants = (event: StorageEvent) => {
      if (event.key !== "alumni-participants" || event.newValue === null) return
      try {
        const rows = JSON.parse(event.newValue) as Row[]
        if (Array.isArray(rows)) setParticipantsState(rows)
      } catch {
        // Ignore invalid data written by another tab.
      }
    }
    window.addEventListener("storage", syncParticipants)
    return () => window.removeEventListener("storage", syncParticipants)
  }, [])
  useEffect(() => {
    try {
      const saved = localStorage.getItem("alumni-settings")
      if (saved) {
        const settings = JSON.parse(saved)
        setEventName(settings.eventName ?? "งานเลี้ยงรุ่น โรงเรียนสงค์วิทยา")
        setEventDate(settings.eventDate ?? "15 มีนาคม 2568")
        setAdminName(settings.adminName ?? "ผู้ดูแลระบบ")
      }
    } catch {
      /* ใช้ค่าตั้งต้นเมื่ออ่านข้อมูลเดิมไม่ได้ */
    }
  }, [])
  useEffect(() => {
    let cancelled = false
    void fetch("/api/settings", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((settings) => {
        if (!settings || cancelled) return
        if (settings.eventName) setEventName(settings.eventName)
        if (settings.eventDate) setEventDate(settings.eventDate)
        if (settings.venue) setEventVenue(settings.venue)
        if (settings.adminName) setAdminName(settings.adminName)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])
  const rowsByPage: Record<string, Row[]> = {
    participants,
    packages,
    shirts,
    tokens,
  }
  const saveByPage: Record<string, (rows: Row[]) => void> = {
    participants: setParticipants,
    packages: savePackages,
    shirts: saveShirts,
    tokens: saveTokens,
  }
  const title =
    nav.find((item) => item.key === page)?.label ??
    (page === "settings"
      ? "ตั้งค่าระบบ"
      : page === "help"
        ? "ศูนย์ช่วยเหลือ"
        : "รายงาน")
  const filtered = useMemo(
    () =>
      (rowsByPage[page] ?? []).filter((row) =>
        Object.values(row)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [page, query, participants, packages, shirts, tokens],
  )
  const paid = participants.filter((row) => row.status === "ชำระแล้ว").length
  const sales = participants.reduce((sum, row) => {
    if (row.status !== "ชำระแล้ว") return sum
    if (row.packagePrice !== "") return sum + Number(row.packagePrice)
    const packageName = String(row.package).trim().toLowerCase()
    const matchingPackage = packages.find(
      (item) => String(item.name).trim().toLowerCase() === packageName,
    )
    const isVip = packageName.includes("vip")
    return sum + Number(matchingPackage?.price ?? (isVip ? 2500 : 1200))
  }, 0)
  const pendingPayments = participants.filter(
    (row) => row.status === "รอตรวจสอบ",
  ).length
  const lowStock = shirts.filter(
    (row) => Number(row.stock) > 0 && Number(row.stock) <= 10,
  )

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(""), 2600)
  }
  function updateParticipant(row: Row) {
    setParticipants((current) =>
      current.map((item) => (item.id === row.id ? row : item)),
    )
  }
  function exportCsv(rows: Row[], columns: Column[], file: string) {
    const csv = [
      columns.map((c) => c.label),
      ...rows.map((row) => columns.map((c) => String(row[c.key] ?? ""))),
    ]
      .map((line) =>
        line
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n")
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = file
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function saveDialog(form: FormData) {
    if (!config[page] || !dialog) return
    const current = rowsByPage[page]
    const values: Row = {
      ...(dialog === "new" ? {} : dialog),
      id: dialog === "new" ? String(Date.now()) : dialog.id,
    }
    const selectedShirtSizes =
      page === "shirts" && dialog === "new"
        ? form.getAll("shirtSizes").map(String).filter(Boolean)
        : []
    config[page].columns.forEach((column) => {
      const raw = String(form.get(column.key) ?? "")
      values[column.key] = column.type === "number" ? Number(raw || 0) : raw
    })
    if (page === "shirts") {
      const imageFile = form.get("shirtImage")
      if (imageFile instanceof File && imageFile.size > 0) {
        try {
          values.image = await imageFileToDataUrl(imageFile)
        } catch {
          notify("Could not read the selected image.")
          return
        }
      } else if (dialog !== "new") {
        values.image = typeof dialog.image === "string" ? dialog.image : ""
      }
    }
    if (page === "shirts" && dialog === "new") {
      if (selectedShirtSizes.length === 0) {
        notify("Select at least one shirt size.")
        return
      }
      const sameName = current.filter(
        (row) =>
          String(row.name).trim().toLowerCase() ===
          String(values.name).trim().toLowerCase(),
      )
      const duplicates = selectedShirtSizes.filter((size) =>
        sameName.some((row) => String(row.size) === size),
      )
      if (duplicates.length > 0) {
        notify(`This shirt already has size(s): ${duplicates.join(", ")}`)
        return
      }
    }
    if (page === "participants") {
      const email = String(values.email).trim().toLowerCase()
      if (
        current.some(
          (row) =>
            row.id !== values.id &&
            String(row.email).trim().toLowerCase() === email,
        )
      ) {
        notify("อีเมลนี้มีอยู่ในรายการแล้ว")
        return
      }
    }
    if (page === "packages" && Number(values.sold) > Number(values.quota)) {
      notify("จำนวนบัตรที่จำหน่ายแล้วต้องไม่เกินจำนวนบัตรทั้งหมด")
      return
    }
    if (
      config[page].columns.some(
        (column) =>
          column.type === "number" &&
          !Number.isFinite(Number(values[column.key])),
      )
    ) {
      notify("กรุณากรอกตัวเลขให้ถูกต้อง")
      return
    }
    if (page === "participants") {
      const isNew = dialog === "new"
      const response = await fetch(
        isNew ? "/api/guests" : `/api/guests/${encodeURIComponent(String(values.id))}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            generation: Number(values.generation ?? 63),
            tokens: Number(values.tokens ?? 0),
          }),
        },
      )
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        notify(String(result.error ?? "บันทึกข้อมูลผู้ร่วมงานไม่สำเร็จ"))
        return
      }
      const savedRow = guestToRow(result)
      setParticipants((currentRows) =>
        isNew
          ? [...currentRows, savedRow]
          : currentRows.map((row) => (row.id === savedRow.id ? savedRow : row)),
      )
      setDialog(null)
      notify(
        isNew
          ? `เพิ่มผู้ร่วมงานแล้ว (${String(result.code ?? "")})`
          : "บันทึกการแก้ไขแล้ว",
      )
      return
    }
    const existingIndex = current.findIndex(
      (row) => String(row.id) === String(values.id),
    )
    const shirtVariants =
      page === "shirts" && dialog === "new"
        ? selectedShirtSizes.map((size, index) => ({
            ...values,
            id: String(Date.now() + index),
            size,
          }))
        : null
    const nextRows = shirtVariants
      ? [...current, ...shirtVariants]
      : existingIndex < 0
        ? [...current, values]
        : current.map((row, index) => (index === existingIndex ? values : row))
    if (page === "packages") {
      const response = await fetch("/api/packages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packages: nextRows }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        notify(String(result.error ?? "บันทึกราคาแพ็กเกจไม่สำเร็จ"))
        return
      }
      savePackages(result as Row[])
    } else if (page === "shirts") {
      const response = await fetch("/api/shirts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shirts: nextRows }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        notify(String(result.error ?? "บันทึกราคาเสื้อไม่สำเร็จ"))
        return
      }
      saveShirts(result as Row[])
    } else {
      saveByPage[page](nextRows)
    }
    setDialog(null)
    notify(
      page === "packages"
        ? "บันทึกแพ็กเกจแล้ว ราคาจะอัปเดตที่หน้า User"
        : page === "shirts"
          ? "บันทึกราคาเสื้อแล้ว ราคาจะอัปเดตที่หน้า User"
          : dialog === "new"
            ? "เพิ่มข้อมูลแล้ว"
            : "บันทึกการแก้ไขแล้ว",
    )
  }

  async function deleteRow(targetPage: string, id: number | string) {
    if (targetPage === "shirts") {
      const nextRows = rowsByPage.shirts.filter(
        (row) => String(row.id) !== String(id),
      )
      const response = await fetch("/api/shirts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shirts: nextRows }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        notify(String(result.error ?? "ลบรายการเสื้อไม่สำเร็จ"))
        return
      }
      saveShirts(result as Row[])
      notify("ลบรายการเสื้อแล้ว")
      return
    }
    if (targetPage === "packages") {
      const nextRows = rowsByPage.packages.filter(
        (row) => String(row.id) !== String(id),
      )
      const response = await fetch("/api/packages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packages: nextRows }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        notify(String(result.error ?? "ลบแพ็กเกจไม่สำเร็จ"))
        return
      }
      savePackages(result as Row[])
      notify("ลบแพ็กเกจแล้ว")
      return
    }
    if (targetPage !== "participants") {
      saveByPage[targetPage](
        rowsByPage[targetPage].filter((row) => row.id !== id),
      )
      notify("ลบรายการแล้ว")
      return
    }
    const response = await fetch(
      `/api/guests/${encodeURIComponent(String(id))}`,
      { method: "DELETE" },
    )
    if (!response.ok) {
      notify("ลบผู้ร่วมงานไม่สำเร็จ")
      return
    }
    setParticipants((currentRows) => currentRows.filter((row) => row.id !== id))
    notify("ลบผู้ร่วมงานแล้ว")
  }

  const viewProps = {
    adminName,
    eventName,
    eventDate,
    eventVenue,
    participants,
    sales,
    shirts,
    tokens,
    nav,
    rowsByPage,
    setPage: navigateToPage,
    page,
    config,
    filtered,
    exportCsv,
    setDialog,
    saveByPage,
    deleteRow,
    participantError,
    participantLoading,
    notify,
    updateParticipant,
    paid,
    setEventName,
    setEventDate,
    setEventVenue,
    setAdminName,
  }
  return (
    <main className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <GraduationCap size={25} />
          </div>
          <div>
            <strong>Alumni Reunion</strong>
            <span>ระบบจัดการงานเลี้ยงรุ่น</span>
          </div>
          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
            aria-label="ปิดเมนู">
            <X size={20} />
          </button>
        </div>
        <div className="side-label">เมนูหลัก</div>
        <nav className="nav-list">
          {nav.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => {
                navigateToPage(key)
                setQuery("")
                setMenuOpen(false)
                setNotificationsOpen(false)
              }}
              className={`nav-item ${page === key ? "active" : ""}`}>
              <Icon size={19} />
              <span>{label}</span>
              {page === key && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon">
              <GraduationCap size={19} />
            </div>
            <strong>Alumni Reunion </strong>
            <span>ระบบจัดการงานเลี้ยงรุ่น</span>
            <div className="support-progress">
              <i />
            </div>
            <small>ระบบพร้อมใช้งาน</small>
          </div>
          <button
            className="logout"
            onClick={() => {
              navigateToPage("dashboard")
              setMenuOpen(false)
              setQuery("")
            }}>
            <Home size={18} />
            กลับหน้าแดชบอร์ด
          </button>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="backdrop"
          onClick={() => setMenuOpen(false)}
          aria-label="ปิดเมนู"
        />
      )}
      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label="เปิดเมนู">
              <Menu />
            </button>
            <div className="breadcrumb">
              หน้าหลัก <span>/</span> <b>{title}</b>
            </div>
          </div>
          <div className="top-actions">
            {config[page] && (
              <label className="search-box">
                <Search size={17} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ค้นหา..."
                />
              </label>
            )}
            <button
              className="icon-button notification"
              aria-label="การแจ้งเตือน"
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}>
              <Bell size={19} />
              {(pendingPayments > 0 || lowStock.length > 0) && <i />}
            </button>
            {notificationsOpen && (
              <div className="notifications-popover" role="status">
                <strong>การแจ้งเตือน</strong>
                {pendingPayments > 0 ? (
                  <button
                    onClick={() => {
                      navigateToPage("participants")
                      setNotificationsOpen(false)
                    }}>
                    มีรายการรอตรวจสอบการชำระเงิน {pendingPayments} รายการ
                  </button>
                ) : (
                  <p>ไม่มีรายการรอตรวจสอบการชำระเงิน</p>
                )}
                {lowStock.length > 0 ? (
                  <button
                    onClick={() => {
                      navigateToPage("shirts")
                      setNotificationsOpen(false)
                    }}>
                    เสื้อใกล้หมด {lowStock.length} รายการ
                  </button>
                ) : (
                  <p>ไม่มีสินค้าใกล้หมด</p>
                )}
              </div>
            )}
            <div className="profile">
              <div className="avatar">{adminName.slice(0, 1)}</div>
              <div className="profile-text">
                <b>{adminName}</b>
                <span>Administrator</span>
              </div>
              <ChevronDown size={16} className="muted" />
            </div>
          </div>
        </header>
        <div className="content">
          {page === "dashboard" && <DashboardPage {...viewProps} />}
          {config[page] && <RecordsPage {...viewProps} />}
          {page === "reports" && <ReportsPage {...viewProps} />}
          {page === "settings" && <SettingsPage {...viewProps} />}
          {page === "help" && <HelpPage {...viewProps} />}
          {page === "topup" && <TokenTopupPage {...viewProps} />}
        </div>
      </section>
      {dialog && config[page] && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialog(null)
          }}>
          <form
            className="modal"
            onSubmit={(event) => {
              event.preventDefault()
              saveDialog(new FormData(event.currentTarget))
            }}>
            <div className="modal-heading">
              <div>
                <h2>{dialog === "new" ? "เพิ่มรายการ" : "แก้ไขรายการ"}</h2>
                <p>{config[page].title}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setDialog(null)}
                aria-label="ปิด">
                <X />
              </button>
            </div>
            <div className="form-grid">
              {config[page].columns
                .filter(
                  (col) =>
                    !(
                      (page === "shirts" && dialog === "new" && col.key === "size") ||
                      (page === "participants" && col.key === "code")
                    ),
                )
                .map((col) => (
                  <label key={col.key}>
                    {page === "shirts" &&
                    dialog === "new" &&
                    col.key === "stock"
                      ? `${col.label} (per selected size)`
                      : col.label}
                    {col.type === "select" ? (
                      <select
                        name={col.key}
                        defaultValue={
                          dialog === "new"
                            ? col.options?.[0]
                            : String(dialog[col.key] ?? "")
                        }>
                        {col.options?.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        name={col.key}
                        type={
                          col.type === "number"
                            ? "number"
                            : col.type === "email"
                              ? "email"
                              : "text"
                        }
                        required={col.key !== "detail"}
                        min={col.type === "number" ? 0 : undefined}
                        defaultValue={
                          dialog === "new"
                            ? col.key === "date"
                              ? new Date().toLocaleDateString("th-TH")
                              : col.key === "generation"
                                ? 63
                                : col.key === "tokens"
                                  ? 0
                                  : ""
                            : String(dialog[col.key] ?? "")
                        }
                      />
                    )}
                  </label>
                ))}
              {page === "shirts" && dialog === "new" && (
                <div>
                  <strong>
                    Choose sizes (one item will be added per size)
                  </strong>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 14,
                      marginTop: 10,
                    }}>
                    {(
                      config.shirts.columns.find((col) => col.key === "size")
                        ?.options || []
                    ).map((size) => (
                      <label
                        key={size}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}>
                        <input type="checkbox" name="shirtSizes" value={size} />
                        {size}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {page === "shirts" && (
                <label>
                  Product image (optional)
                  <input
                    name="shirtImage"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                  />
                  {dialog !== "new" &&
                  typeof dialog.image === "string" &&
                  dialog.image ? (
                    <img
                      src={dialog.image}
                      alt="Current shirt"
                      style={{
                        width: "100%",
                        maxHeight: 180,
                        objectFit: "contain",
                        marginTop: 8,
                      }}
                    />
                  ) : (
                    <span className="settings-note">
                      Choose an image, then save to publish it to the user page.
                    </span>
                  )}
                </label>
              )}
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="outline-button"
                onClick={() => setDialog(null)}>
                ยกเลิก
              </button>
              <button className="primary-button" type="submit">
                <Check size={16} />
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}
      {toast && (
        <div className="toast">
          <Check size={17} />
          {toast}
        </div>
      )}
    </main>
  )
}
