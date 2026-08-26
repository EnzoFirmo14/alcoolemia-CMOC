import type { Employee } from "./components/shared"

const KEY = "bafometro_employees"

const DEFAULTS: Employee[] = [
  { matricula: "123456", nome: "JOÃO DA SILVA", empresa: "BRF", setor: "PRODUÇÃO", nfcId: "00270584711361" },
  { matricula: "99300922", nome: "ENZO DE OLIVEIRA FIRMO", empresa: "CMOC", setor: "TI", nfcId: "00270584711362" },
  { matricula: "99300416", nome: "ROBERTO MANAIA", empresa: "CMOC", setor: "TI", nfcId: "00270584734816" },
  { matricula: "654321", nome: "ANA FERREIRA", empresa: "BRF", setor: "LOGÍSTICA", nfcId: "00270584711364" },
]

export function getEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Employee[]
  } catch {}
  return DEFAULTS
}

export function saveEmployees(employees: Employee[]): void {
  localStorage.setItem(KEY, JSON.stringify(employees))
  window.dispatchEvent(new Event("employees-changed"))
}

export function addEmployee(emp: Employee): void {
  const list = getEmployees()
  const existing = list.findIndex((e) => e.matricula === emp.matricula)
  if (existing >= 0) {
    list[existing] = emp
  } else {
    list.push(emp)
  }
  saveEmployees(list)
}

export function removeEmployee(matricula: string): void {
  saveEmployees(getEmployees().filter((e) => e.matricula !== matricula))
}

export function findByNFC(cardId: string): Employee | null {
  return getEmployees().find((e) => e.nfcId === cardId) ?? null
}
