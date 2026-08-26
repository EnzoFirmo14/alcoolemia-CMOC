import { useState, useEffect, useCallback } from "react"
import { findByNFC as findEmployeeByNFC, getEmployees } from "../employeeStore"
import { addCheckIn, getActiveCheckIn } from "../attendanceStore"
import {
  type Screen,
  NFCWaiting,
  EmployeeCard,
  CheckCircle,
  AlertTriangle,
  PageHeader,
  BottomNav,
  useClock,
  useNFCReader,
} from "../components/shared"

export default function Portaria() {
  const { timeStr, dateStr, nowHM } = useClock()
  const [screen, setScreen] = useState<Screen>({ id: "waiting" })
  const [scanIndex, setScanIndex] = useState(0)
  const [countdown, setCountdown] = useState(5)
  const isWaiting = screen.id === "waiting"

  // Animated countdown auto-return after check-in success
  useEffect(() => {
    if (screen.id === "p_identified") {
      setCountdown(5)
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval)
            setScreen({ id: "waiting" })
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [screen.id])

  // Process a card ID (from real NFC reader or simulation)
  const processCard = useCallback((cardId: string, timeOverride?: string) => {
    const time = timeOverride ?? nowHM
    const emp = findEmployeeByNFC(cardId)

    if (!emp) {
      // Card not in system — show unknown card state
      setScreen({
        id: "p_already",
        emp: { matricula: cardId, nome: "CRACHÁ NÃO CADASTRADO", empresa: "—", setor: "—" },
        time,
      })
      return
    }

    const activeRec = getActiveCheckIn(emp.matricula)
    if (activeRec) {
      setScreen({ id: "p_already", emp, time: activeRec.checkIn })
    } else {
      const rec = addCheckIn(emp, time)
      setScreen({ id: "p_identified", emp, time: rec.checkIn })
    }
  }, [nowHM])

  // Real NFC reader — fires when leitor sends keystrokes + Enter
  useNFCReader(isWaiting, useCallback((cardId: string) => {
    setScreen({ id: "reading" })
    // Small delay so "reading" animation is visible
    setTimeout(() => processCard(cardId), 600)
  }, [processCard]))

  // Demo simulation button
  const handleSimulate = useCallback(() => {
    if (!isWaiting) return
    setScreen({ id: "reading" })

    setTimeout(() => {
      const list = getEmployees()
      const emp = list[scanIndex % list.length]
      setScanIndex((i) => i + 1)
      processCard(emp.nfcId ?? emp.matricula)
    }, 1600)
  }, [isWaiting, scanIndex, processCard])

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="PORTARIA — CHECK-IN" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">

        {/* ── WAITING / READING ── */}
        {(screen.id === "waiting" || screen.id === "reading") && (
          <NFCWaiting
            isReading={screen.id === "reading"}
            subtitle="Encoste o crachá no leitor"
            onSimulate={handleSimulate}
          />
        )}

        {/* ── CHECK-IN REALIZADO ── */}
        {screen.id === "p_identified" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6 fade-up overflow-auto">
            <div className="success-pop">
              <CheckCircle size={96} />
            </div>

            <div className="text-center flex flex-col items-center gap-2">
              <h2 className="text-4xl sm:text-6xl font-black text-green-700 tracking-tight">CHECK-IN REALIZADO</h2>
              <p className="text-lg sm:text-xl text-slate-500 font-medium">
                Registrado às <span className="font-bold text-slate-700">{screen.time}</span>
              </p>
              
              {/* Barra de Progresso e Countdown Visual */}
              <div className="w-full max-w-xs flex flex-col items-center gap-1.5 mt-2">
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-green-600 h-full transition-all duration-1000 ease-linear rounded-full"
                    style={{ width: `${(countdown / 5) * 100}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
                  <span>Retornando em</span>
                  <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-black">
                    {countdown}s
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full max-w-2xl">
              <EmployeeCard emp={screen.emp} checkIn={screen.time} />
            </div>

            <div className="bg-green-50 border-2 border-green-200 rounded-2xl px-10 py-5 text-center">
              <p className="text-sm font-black text-green-500 tracking-widest uppercase mb-1">Próxima etapa</p>
              <p className="text-2xl font-black text-green-800 tracking-wide">SEGUIR PARA O SERVIÇO MÉDICO</p>
            </div>

            <button
              onClick={() => setScreen({ id: "waiting" })}
              className="px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
            >
              VOLTAR
            </button>
          </div>
        )}

        {/* ── JÁ REALIZADO / NÃO CADASTRADO ── */}
        {screen.id === "p_already" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-8 p-8 fade-up overflow-auto">
            <AlertTriangle size={80} />

            <div className="text-center">
              {screen.emp.nome === "CRACHÁ NÃO CADASTRADO" ? (
                <>
                  <h2 className="text-5xl font-black text-red-600 tracking-tight">CRACHÁ NÃO CADASTRADO</h2>
                  <p className="text-xl text-slate-500 mt-3 font-medium">
                    ID: <span className="font-mono font-black text-slate-700">{screen.emp.matricula}</span>
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-5xl font-black text-amber-600 tracking-tight">CHECK-IN JÁ REALIZADO</h2>
                  <p className="text-xl text-slate-500 mt-3 font-medium">Não é necessário realizar outro check-in.</p>
                </>
              )}
            </div>

            {screen.emp.nome !== "CRACHÁ NÃO CADASTRADO" && (
              <div className="w-full max-w-2xl space-y-4">
                <EmployeeCard emp={screen.emp} checkIn={screen.time} />
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 text-center">
                  <p className="text-lg font-black text-amber-700 tracking-widest">AGUARDANDO SERVIÇO MÉDICO</p>
                  <p className="text-base text-amber-600 font-medium mt-1">Check-in realizado às {screen.time}</p>
                </div>
              </div>
            )}

            <button
              onClick={() => setScreen({ id: "waiting" })}
              className="min-w-52 py-5 bg-slate-800 hover:bg-slate-700 text-white text-2xl font-black rounded-2xl transition-all tracking-widest"
            >
              OK
            </button>
          </div>
        )}
      </main>

      <BottomNav active="portaria" />
    </div>
  )
}
