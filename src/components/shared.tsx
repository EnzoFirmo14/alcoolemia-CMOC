import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router"
import { useCurrentUser, logout, type UserRole } from "../authStore"

// Shared types, data, icons, and components

export type Mode = "portaria" | "medico" | "dashboard" | "relatorios" | "historico" | "cadastro"
export type Resultado = "POSITIVO" | "NEGATIVO"

export interface Employee {
  matricula: string
  nome: string
  empresa: string
  setor: string
  nfcId?: string
}

export type Screen =
  | { id: "waiting" }
  | { id: "reading" }
  | { id: "p_identified"; emp: Employee; time: string }
  | { id: "p_already"; emp: Employee; time: string }
  | { id: "m_identified"; emp: Employee; time: string }
  | { id: "m_confirm"; emp: Employee; time: string; pending: Resultado }
  | { id: "m_completed"; emp: Employee; checkIn: string; checkOut: string; resultado: Resultado }
  | { id: "m_no_checkin"; emp: Employee }
  | { id: "m_already_done"; emp: Employee; checkIn: string; checkOut: string; resultado: Resultado }

export interface AttRecord {
  matricula: string
  nome: string
  empresa: string
  setor: string
  checkIn: string
  checkOut: string | null
  resultado: Resultado | null
  status: "AGUARDANDO" | "CONCLUÍDO"
  tempo: string
}

// Re-export helpers
export { getEmployees, findByNFC as findEmployeeByNFC } from "../employeeStore"
export const EMPLOYEES: Employee[] = []
export const INITIAL_RECORDS: AttRecord[] = []

// ── SVG Icons ──────────────────────────────────────────────────────────────
export function NFCIcon({ size = 80, color = "white" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <circle cx="28" cy="40" r="6" fill={color} />
      <path d="M38 26 A18 18 0 0 1 38 54" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M48 18 A30 30 0 0 1 48 62" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M58 10 A42 42 0 0 1 58 70" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function CheckCircle({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      <circle cx="36" cy="36" r="34" fill="#16A34A" />
      <path d="M20 36L31 47L52 25" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function WarningCircle({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      <circle cx="36" cy="36" r="34" fill="#DC2626" />
      <path d="M36 22V40" stroke="white" strokeWidth="5" strokeLinecap="round" />
      <circle cx="36" cy="50" r="3.5" fill="white" />
    </svg>
  )
}

export function AlertTriangle({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      <path d="M36 8L68 62H4L36 8Z" fill="#D97706" />
      <path d="M36 28V44" stroke="white" strokeWidth="4" strokeLinecap="round" />
      <circle cx="36" cy="53" r="3" fill="white" />
    </svg>
  )
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg className="animate-spin" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  )
}

// ── Tab SVG Icons ─────────────────────────────────────────────────────────
function PortariaIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 10h6" />
      <path d="M9 14h6" />
      <path d="M9 18h6" />
    </svg>
  )
}

function MedicoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20" />
      <path d="M2 12h20" />
    </svg>
  )
}

function DashboardIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  )
}

function RelatoriosIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}

function HistoricoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function CadastroIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  )
}

// ── Status dot ─────────────────────────────────────────────────────────────
export function StatusDot({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2.5 h-2.5 rounded-full ${ok ? "bg-green-400" : "bg-red-500"}`} />
      <span className={`text-xs font-semibold tracking-wide ${ok ? "text-green-300" : "text-red-300"}`}>{label}</span>
    </div>
  )
}

// ── Employee card ──────────────────────────────────────────────────────────
export function EmployeeCard({
  emp,
  checkIn,
  compact = false,
}: {
  emp: Employee
  checkIn?: string
  compact?: boolean
}) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${compact ? "p-4 sm:p-5" : "p-6 sm:p-8"}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
        <div>
          <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1">Nome</p>
          <p className={`font-black text-slate-900 leading-tight ${compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl"}`}>{emp.nome}</p>
        </div>
        <div>
          <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1">Matrícula</p>
          <p className={`font-black font-mono ${compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl"}`} style={{color: "#2D1B69"}}>{emp.matricula}</p>
        </div>
        <div>
          <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1">Empresa</p>
          <p className={`font-bold text-slate-700 ${compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"}`}>{emp.empresa}</p>
        </div>
        <div>
          <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1">Setor</p>
          <p className={`font-bold text-slate-700 ${compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"}`}>{emp.setor}</p>
        </div>
        {checkIn && (
          <div>
            <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1">Check-in</p>
            <p className={`font-bold text-slate-700 font-mono ${compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"}`}>{checkIn}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Modal overlay ──────────────────────────────────────────────────────────
export function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-10 fade-up my-auto">{children}</div>
    </div>
  )
}

// ── Empty State ────────────────────────────────────────────────────────────
export function EmptyState({ message = "Nenhum funcionário encontrado." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl my-4">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-3">
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6" />
        <path d="m9 9 6 6" />
      </svg>
      <p className="text-lg font-bold text-slate-600">{message}</p>
      <p className="text-xs text-slate-400 mt-1 font-medium">Os dados serão atualizados assim que houver novas leituras na portaria.</p>
    </div>
  )
}

// ── NFC Waiting ────────────────────────────────────────────────────────────
export function NFCWaiting({
  isReading,
  subtitle,
  onSimulate,
}: {
  isReading: boolean
  subtitle: string
  onSimulate: () => void
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 sm:gap-10 p-4">
      <p className="text-lg sm:text-xl font-semibold text-slate-500 text-center">{subtitle}</p>

      <div className="relative flex items-center justify-center">
        <div className={`absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border-4 border-purple-300/60 ${isReading ? "ring-reading" : "ring-idle"}`} />
        <div className={`absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border-4 border-purple-300/60 ${isReading ? "ring-reading-2" : "ring-idle-2"}`} />

        <button
          onClick={onSimulate}
          disabled={isReading}
          style={isReading ? {backgroundColor: "#3d2590"} : {backgroundColor: "#2D1B69"}}
          className={`relative z-10 w-44 h-44 sm:w-56 sm:h-56 rounded-full flex items-center justify-center transition-all select-none
            ${isReading
              ? "scale-105 cursor-wait nfc-reading"
              : "hover:scale-105 cursor-pointer nfc-idle active:scale-95"
            }`}
        >
          <NFCIcon size={80} color="white" />
        </button>
      </div>

      <div className="text-center">
        <p className={`text-xl sm:text-2xl font-black tracking-widest ${isReading ? "animate-pulse" : "text-slate-400"}`} style={isReading ? {color: "#2D1B69"} : {}}>
          {isReading ? "● LENDO CRACHÁ..." : "● AGUARDANDO LEITURA DO CRACHÁ"}
        </p>
        {!isReading && (
          <p className="text-xs sm:text-sm text-slate-400 mt-2 font-medium">Toque no ícone para simular leitura NFC</p>
        )}
      </div>
    </div>
  )
}

// ── Page header ────────────────────────────────────────────────────────────
export function PageHeader({
  title,
  color = "bg-blue-700",
  time,
  date,
  nfcOk = true,
  netOk = true,
}: {
  title: string
  color?: string
  time: string
  date: string
  nfcOk?: boolean
  netOk?: boolean
}) {
  const user = useCurrentUser()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  return (
    <header className={`${color} text-white px-4 sm:px-6 py-3 flex items-center gap-4 sm:gap-6 shrink-0`}>
      <div className="flex items-center gap-3">
        <img src="/cmoc-logo.jpg" alt="CMOC" className="h-9 w-9 rounded-lg object-cover shadow-sm" />
        <div className="leading-tight">
          <p className="text-[10px] font-semibold text-white/60 tracking-widest uppercase">CMOC — SISTEMA</p>
          <p className="text-sm sm:text-base font-black tracking-widest">{title}</p>
        </div>
      </div>

      <div className="flex-1" />

      {user && (
        <div className="hidden md:flex items-center gap-2 bg-black/20 rounded-lg px-3 py-1.5 border border-white/10">
          <span className="text-xs">👤</span>
          <div className="text-left leading-tight">
            <p className="text-xs font-black">{user.name}</p>
            <p className="text-[9px] text-white/70 font-semibold uppercase">{user.role}</p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="bg-white/10 rounded-lg px-2.5 py-1 text-center hidden sm:block">
          <p className="text-[10px] text-white/60 font-medium">{date}</p>
          <p className="text-base font-black font-mono tracking-widest">{time}</p>
        </div>
        <div className="flex flex-col gap-1">
          <StatusDot ok={nfcOk} label={nfcOk ? "NFC" : "NFC OFF"} />
          <StatusDot ok={netOk} label={netOk ? "ONLINE" : "OFFLINE"} />
        </div>

        <button
          onClick={handleLogout}
          title="Encerrar Sessão"
          className="ml-2 px-3 py-1.5 bg-red-600/80 hover:bg-red-600 active:bg-red-700 text-white text-xs font-black rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
        >
          <span>🚪</span>
          <span className="hidden sm:inline">SAIR</span>
        </button>
      </div>
    </header>
  )
}

// ── Bottom nav ─────────────────────────────────────────────────────────────
export function BottomNav({ active }: { active: Mode }) {
  const currentUser = useCurrentUser()
  const role = currentUser?.role || "admin"

  const allTabs: { id: Mode; label: string; icon: React.ReactNode; path: string; roles: UserRole[] }[] = [
    { id: "portaria", label: "PORTARIA", icon: <PortariaIcon />, path: "/portaria", roles: ["portaria", "admin"] },
    { id: "medico", label: "MÉDICO", icon: <MedicoIcon />, path: "/medico", roles: ["medico", "admin"] },
    { id: "dashboard", label: "PAINEL", icon: <DashboardIcon />, path: "/dashboard", roles: ["admin"] },
    { id: "relatorios", label: "RELATÓRIOS", icon: <RelatoriosIcon />, path: "/relatorios", roles: ["admin"] },
    { id: "historico", label: "HISTÓRICO", icon: <HistoricoIcon />, path: "/historico", roles: ["admin"] },
    { id: "cadastro", label: "CADASTRO", icon: <CadastroIcon />, path: "/cadastro", roles: ["admin"] },
  ]

  const visibleTabs = allTabs.filter((t) => t.roles.includes(role))

  return (
    <nav className="bg-white border-t border-slate-200 flex shrink-0 shadow-lg overflow-x-auto">
      {visibleTabs.map((t) => (
        <Link
          key={t.id}
          to={t.path}
          style={active === t.id ? {backgroundColor: "#2D1B69", borderTopColor: "#4DB848"} : {}}
          className={`flex-1 min-w-[72px] py-2.5 px-1 flex flex-col items-center justify-center gap-1 transition-all text-[10px] sm:text-xs font-bold tracking-wider no-underline select-none
            ${active === t.id
              ? "text-white border-t-4"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 border-t-4 border-transparent"
            }`}
        >
          <span className="shrink-0">{t.icon}</span>
          <span className="truncate">{t.label}</span>
        </Link>
      ))}
    </nav>
  )
}

// ── useNFCReader hook ──────────────────────────────────────────────────────
export function useNFCReader(
  enabled: boolean,
  onCardRead: (cardId: string) => void
) {
  useEffect(() => {
    if (!enabled) return

    let buffer = ""
    let flushTimer: ReturnType<typeof setTimeout>

    const flush = () => {
      const id = buffer.trim()
      buffer = ""
      if (id.length >= 6) onCardRead(id)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return

      if (e.key === "Enter") {
        clearTimeout(flushTimer)
        flush()
        return
      }

      if (e.key.length === 1) {
        buffer += e.key
        clearTimeout(flushTimer)
        flushTimer = setTimeout(flush, 150)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      clearTimeout(flushTimer)
    }
  }, [enabled, onCardRead])
}

// ── useClock hook ──────────────────────────────────────────────────────────
export function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const timeStr = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  const dateStr = now.toLocaleDateString("pt-BR")
  const nowHM = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  return { timeStr, dateStr, nowHM }
}
