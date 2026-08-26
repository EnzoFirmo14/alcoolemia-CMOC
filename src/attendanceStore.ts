import { useState, useEffect } from "react"
import type { Employee, Resultado } from "./components/shared"

export interface AttendanceRecord {
  id: string
  matricula: string
  nome: string
  empresa: string
  setor: string
  checkIn: string
  checkOut: string | null
  resultado: Resultado | null
  status: "AGUARDANDO" | "CONCLUÍDO"
  tempo: string
  data: string
  createdAt: number
}

const STORAGE_KEY = "bafometro_attendance_records"
const EVENT_NAME = "attendance-changed"

const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("bafometro_attendance_channel") : null

function getTodayString(): string {
  const d = new Date()
  const day = String(d.getDate()).padStart(2, "0")
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const year = d.getFullYear()
  return `${day}/${month}/${year}`
}

const DEFAULT_RECORDS: AttendanceRecord[] = [
  { id: "rec_1", matricula: "789012", nome: "CARLOS SOUZA", empresa: "BRF", setor: "EXPEDIÇÃO", checkIn: "14:38", checkOut: "14:55", resultado: "NEGATIVO", status: "CONCLUÍDO", tempo: "—", data: getTodayString(), createdAt: Date.now() - 3600000 },
  { id: "rec_2", matricula: "345678", nome: "MARIA OLIVEIRA", empresa: "BRF", setor: "QUALIDADE", checkIn: "14:20", checkOut: null, resultado: null, status: "AGUARDANDO", tempo: "23 min", data: getTodayString(), createdAt: Date.now() - 2500000 },
  { id: "rec_3", matricula: "654321", nome: "ANA FERREIRA", empresa: "BRF", setor: "LOGÍSTICA", checkIn: "14:05", checkOut: "14:18", resultado: "NEGATIVO", status: "CONCLUÍDO", tempo: "—", data: getTodayString(), createdAt: Date.now() - 2000000 },
  { id: "rec_4", matricula: "111111", nome: "PEDRO ALVES", empresa: "BRF", setor: "PRODUÇÃO", checkIn: "13:50", checkOut: "14:02", resultado: "POSITIVO", status: "CONCLUÍDO", tempo: "—", data: getTodayString(), createdAt: Date.now() - 1500000 },
  { id: "rec_5", matricula: "222222", nome: "LUCAS PINTO", empresa: "BRF", setor: "MANUTENÇÃO", checkIn: "13:30", checkOut: "13:45", resultado: "NEGATIVO", status: "CONCLUÍDO", tempo: "—", data: getTodayString(), createdAt: Date.now() - 1000000 },
]

export function getAttendanceRecords(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as AttendanceRecord[]
  } catch {}
  saveAttendanceRecords(DEFAULT_RECORDS)
  return DEFAULT_RECORDS
}

function saveAttendanceRecords(records: AttendanceRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {}
  notifyListeners()
}

function notifyListeners(): void {
  window.dispatchEvent(new CustomEvent(EVENT_NAME))
  if (channel) {
    channel.postMessage({ type: "UPDATE" })
  }
}

export function subscribeAttendance(callback: () => void): () => void {
  const handler = () => callback()
  window.addEventListener(EVENT_NAME, handler)
  window.addEventListener("storage", handler)

  let onChannelMessage: ((e: MessageEvent) => void) | null = null
  if (channel) {
    onChannelMessage = () => callback()
    channel.addEventListener("message", onChannelMessage)
  }

  return () => {
    window.removeEventListener(EVENT_NAME, handler)
    window.removeEventListener("storage", handler)
    if (channel && onChannelMessage) {
      channel.removeEventListener("message", onChannelMessage)
    }
  }
}

export function useAttendanceRecords(): AttendanceRecord[] {
  const [records, setRecords] = useState<AttendanceRecord[]>(getAttendanceRecords)

  useEffect(() => {
    const unsubscribe = subscribeAttendance(() => {
      setRecords(getAttendanceRecords())
    })
    return unsubscribe
  }, [])

  return records
}

export function getActiveCheckIn(matricula: string): AttendanceRecord | undefined {
  const records = getAttendanceRecords()
  return records.find((r) => r.matricula === matricula && r.data === getTodayString())
}

/** Demo only: resets an existing record back to AGUARDANDO so it can be re-tested */
export function resetRecordForDemo(matricula: string): void {
  const records = getAttendanceRecords()
  const today = getTodayString()
  const index = records.findIndex((r) => r.matricula === matricula && r.data === today)
  if (index !== -1) {
    records[index] = {
      ...records[index],
      checkOut: null,
      resultado: null,
      status: "AGUARDANDO",
      tempo: "Agora",
    }
    saveAttendanceRecords(records)
  }
}

export function addCheckIn(emp: Employee, timeStr: string): AttendanceRecord {
  const records = getAttendanceRecords()
  const today = getTodayString()

  const existing = records.find((r) => r.matricula === emp.matricula && r.data === today)
  if (existing) {
    return existing
  }

  const newRecord: AttendanceRecord = {
    id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    matricula: emp.matricula,
    nome: emp.nome,
    empresa: emp.empresa,
    setor: emp.setor,
    checkIn: timeStr,
    checkOut: null,
    resultado: null,
    status: "AGUARDANDO",
    tempo: "Agora",
    data: today,
    createdAt: Date.now(),
  }

  const updated = [newRecord, ...records]
  saveAttendanceRecords(updated)
  return newRecord
}

export function completeTest(matricula: string, resultado: Resultado, checkOutTime: string): AttendanceRecord | null {
  const records = getAttendanceRecords()
  const today = getTodayString()

  const index = records.findIndex((r) => r.matricula === matricula && r.data === today && r.status === "AGUARDANDO")
  if (index === -1) {
    const anyIndex = records.findIndex((r) => r.matricula === matricula && r.data === today)
    if (anyIndex !== -1) {
      records[anyIndex] = {
        ...records[anyIndex],
        checkOut: checkOutTime,
        resultado,
        status: "CONCLUÍDO",
        tempo: "—",
      }
      saveAttendanceRecords(records)
      return records[anyIndex]
    }
    return null
  }

  records[index] = {
    ...records[index],
    checkOut: checkOutTime,
    resultado,
    status: "CONCLUÍDO",
    tempo: "—",
  }

  saveAttendanceRecords(records)
  return records[index]
}
