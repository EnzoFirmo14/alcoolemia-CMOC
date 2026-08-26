import { useState, useEffect, useCallback } from "react"
import { findByNFC as findEmployeeByNFC, getEmployees } from "../employeeStore"
import { getActiveCheckIn, completeTest, resetRecordForDemo } from "../attendanceStore"
import {
  type Screen,
  type Resultado,
  type Employee,
  NFCWaiting,
  EmployeeCard,
  CheckCircle,
  WarningCircle,
  AlertTriangle,
  Modal,
  PageHeader,
  BottomNav,
  useClock,
  useNFCReader,
} from "../components/shared"

export default function Medico() {
  const { timeStr, dateStr, nowHM } = useClock()
  const [screen, setScreen] = useState<Screen>({ id: "waiting" })
  const [scanIndex, setScanIndex] = useState(0)
  const isWaiting = screen.id === "waiting"

  useEffect(() => {
    if (screen.id === "m_completed") {
      const t = setTimeout(() => setScreen({ id: "waiting" }), 5000)
      return () => clearTimeout(t)
    }
  }, [screen])

  const processCard = useCallback((cardId: string) => {
    const emp = findEmployeeByNFC(cardId)

    if (!emp) {
      setScreen({
        id: "m_no_checkin",
        emp: { matricula: cardId, nome: "CRACHÁ NÃO CADASTRADO", empresa: "—", setor: "—" },
      })
      return
    }

    const rec = getActiveCheckIn(emp.matricula)

    if (!rec) {
      setScreen({ id: "m_no_checkin", emp })
      return
    }

    if (rec.status === "CONCLUÍDO") {
      setScreen({
        id: "m_already_done",
        emp,
        checkIn: rec.checkIn,
        checkOut: rec.checkOut ?? "—",
        resultado: rec.resultado ?? "NEGATIVO",
      })
      return
    }

    setScreen({ id: "m_identified", emp, time: rec.checkIn })
  }, [])

  // Real NFC reader
  useNFCReader(isWaiting, useCallback((cardId: string) => {
    setScreen({ id: "reading" })
    setTimeout(() => processCard(cardId), 600)
  }, [processCard]))

  // Demo simulation
  const handleSimulate = useCallback(() => {
    if (!isWaiting) return
    setScreen({ id: "reading" })

    setTimeout(() => {
      const list = getEmployees()
      const emp = list[scanIndex % list.length]
      setScanIndex((i) => i + 1)
      // Reset para AGUARDANDO antes de processar, permitindo retestar
      resetRecordForDemo(emp.nfcId ?? emp.matricula)
      resetRecordForDemo(emp.matricula)
      processCard(emp.nfcId ?? emp.matricula)
    }, 1600)
  }, [isWaiting, scanIndex, processCard])

  const handleResultado = (emp: Employee, time: string, pending: Resultado) => {
    setScreen({ id: "m_confirm", emp, time, pending })
  }

  const confirmar = (emp: Employee, time: string, resultado: Resultado) => {
    const updated = completeTest(emp.matricula, resultado, nowHM)
    const checkOutTime = updated?.checkOut ?? nowHM
    setScreen({ id: "m_completed", emp, checkIn: time, checkOut: checkOutTime, resultado })
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="SERVIÇO MÉDICO — BAFÔMETRO" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">

        {/* ── WAITING / READING ── */}
        {(screen.id === "waiting" || screen.id === "reading") && (
          <NFCWaiting
            isReading={screen.id === "reading"}
            subtitle="Encoste o crachá após realizar o bafômetro"
            onSimulate={handleSimulate}
          />
        )}

        {/* ── FUNCIONÁRIO IDENTIFICADO + BOTÕES ── */}
        {screen.id === "m_identified" && (
          <div className="flex-1 flex flex-col gap-5 p-6 fade-up overflow-auto">
            <EmployeeCard emp={screen.emp} checkIn={screen.time} compact />

            <div className="bg-slate-800 rounded-2xl p-4 text-center">
              <p className="text-xs font-black text-slate-400 tracking-widest mb-0.5">BAFÔMETRO</p>
              <p className="text-2xl font-black text-white tracking-widest">REGISTRE O RESULTADO</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-5 flex-1 min-h-0">
              <button
                onClick={() => handleResultado(screen.emp, screen.time, "NEGATIVO")}
                className="flex-1 bg-green-600 hover:bg-green-500 active:bg-green-700 text-white rounded-3xl flex flex-col items-center justify-center gap-3 p-6 transition-all shadow-lg hover:shadow-green-200/60 hover:scale-[1.01] min-h-40"
              >
                <CheckCircle size={64} />
                <span className="text-4xl sm:text-5xl font-black tracking-widest">NEGATIVO</span>
                <span className="text-sm font-semibold text-green-100 tracking-wide">Sem álcool detectado (0,00 mg/L)</span>
              </button>

              <button
                onClick={() => handleResultado(screen.emp, screen.time, "POSITIVO")}
                className="sm:w-1/5 bg-red-800 hover:bg-red-700 active:bg-red-900 text-white rounded-3xl flex flex-col items-center justify-center gap-2 p-3 transition-all shadow-lg hover:shadow-red-200/40 border-2 border-red-500 min-h-40"
              >
                <WarningCircle size={28} />
                <span className="text-sm font-black tracking-widest text-center leading-tight">POSITIVO</span>
              </button>
            </div>
          </div>
        )}

        {/* ── CONFIRMAÇÃO ── */}
        {screen.id === "m_confirm" && (() => {
          const { emp, time, pending } = screen
          const isPos = pending === "POSITIVO"
          return (
            <>
              <div className="flex-1 flex flex-col gap-5 p-6 opacity-30 pointer-events-none">
                <EmployeeCard emp={emp} checkIn={time} compact />
                <div className="bg-slate-800 rounded-2xl p-4 text-center">
                  <p className="text-2xl font-black text-white tracking-widest">REGISTRE O RESULTADO</p>
                </div>
              </div>
              <Modal>
                <div className="flex flex-col items-center gap-6 text-center">
                  {isPos ? <WarningCircle size={72} /> : <CheckCircle size={72} />}
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 mb-2">CONFIRMAR RESULTADO?</h2>
                    <p className="text-lg text-slate-500 font-medium">Resultado selecionado:</p>
                    <p className={`text-5xl font-black mt-2 tracking-widest ${isPos ? "text-red-600" : "text-green-600"}`}>
                      {pending}
                    </p>
                    <p className="text-sm text-slate-400 font-semibold mt-2">
                      {emp.nome} · {emp.matricula}
                    </p>
                  </div>
                  <div className="flex gap-4 w-full mt-2">
                    <button
                      onClick={() => setScreen({ id: "m_identified", emp, time })}
                      className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl font-black rounded-2xl transition-all"
                    >
                      CANCELAR
                    </button>
                    <button
                      onClick={() => confirmar(emp, time, pending)}
                      className={`flex-1 py-4 text-white text-xl font-black rounded-2xl transition-all
                        ${isPos ? "bg-red-600 hover:bg-red-500" : "bg-green-600 hover:bg-green-500"}`}
                    >
                      CONFIRMAR
                    </button>
                  </div>
                </div>
              </Modal>
            </>
          )
        })()}

        {/* ── CONCLUÍDO ── */}
        {screen.id === "m_completed" && (() => {
          const { emp, checkIn, checkOut, resultado } = screen
          const isPos = resultado === "POSITIVO"
          return (
            <div className="flex-1 flex flex-col items-center justify-center gap-7 p-8 fade-up overflow-auto">
              <div className="success-pop">
                {isPos ? <WarningCircle size={88} /> : <CheckCircle size={88} />}
              </div>
              <div className="text-center">
                <h2 className="text-5xl font-black text-slate-900 tracking-tight">ATENDIMENTO CONCLUÍDO</h2>
                <p className="text-lg text-slate-500 mt-2 font-medium">
                  Check-out registrado com sucesso. · Voltando em 5 seg...
                </p>
              </div>
              <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-sm p-7">
                <div className="grid grid-cols-2 gap-x-10 gap-y-4 mb-5">
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-0.5">Nome</p>
                    <p className="text-2xl font-black text-slate-900">{emp.nome}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-0.5">Matrícula</p>
                    <p className="text-2xl font-black text-[#2D1B69] font-mono">{emp.matricula}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-0.5">Empresa</p>
                    <p className="text-xl font-bold text-slate-700">{emp.empresa}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-0.5">Setor</p>
                    <p className="text-xl font-bold text-slate-700">{emp.setor}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-0.5">Check-in</p>
                    <p className="text-xl font-bold text-slate-700 font-mono">{checkIn}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-0.5">Check-out</p>
                    <p className="text-xl font-bold text-slate-700 font-mono">{checkOut}</p>
                  </div>
                </div>
                <div className={`rounded-xl p-5 text-center ${isPos ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
                  <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1">RESULTADO BAFÔMETRO</p>
                  <p className={`text-5xl font-black tracking-widest ${isPos ? "text-red-600" : "text-green-700"}`}>{resultado}</p>
                </div>
              </div>
              <button
                onClick={() => setScreen({ id: "waiting" })}
                className="px-10 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
              >
                VOLTAR
              </button>
            </div>
          )
        })()}

        {/* ── SEM CHECK-IN ── */}
        {screen.id === "m_no_checkin" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-8 p-8 fade-up">
            <WarningCircle size={80} />
            <div className="text-center">
              <h2 className="text-5xl font-black text-red-700 tracking-tight">CHECK-IN NÃO ENCONTRADO</h2>
              <p className="text-xl text-slate-500 mt-3 font-medium">
                {screen.emp.nome === "CRACHÁ NÃO CADASTRADO"
                  ? `ID lido: ${screen.emp.matricula}`
                  : "Este funcionário não possui um check-in registrado na portaria."}
              </p>
            </div>
            <div className="w-full max-w-2xl">
              <EmployeeCard emp={screen.emp} />
            </div>
            <button
              onClick={() => setScreen({ id: "waiting" })}
              className="min-w-52 py-5 bg-slate-800 hover:bg-slate-700 text-white text-2xl font-black rounded-2xl transition-all tracking-widest"
            >
              OK
            </button>
          </div>
        )}

        {/* ── JÁ FINALIZADO ── */}
        {screen.id === "m_already_done" && (() => {
          const { emp, checkIn, checkOut, resultado } = screen
          const isPos = resultado === "POSITIVO"
          return (
            <div className="flex-1 flex flex-col items-center justify-center gap-8 p-8 fade-up overflow-auto">
              <AlertTriangle size={80} />
              <div className="text-center">
                <h2 className="text-5xl font-black text-amber-600 tracking-tight">ATENDIMENTO JÁ CONCLUÍDO</h2>
                <p className="text-xl text-slate-500 mt-3 font-medium">Este atendimento já foi encerrado.</p>
              </div>
              <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-sm p-7">
                <div className="grid grid-cols-2 gap-x-10 gap-y-4 mb-4">
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase">Nome</p>
                    <p className="text-2xl font-black text-slate-900">{emp.nome}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase">Matrícula</p>
                    <p className="text-2xl font-black text-[#2D1B69] font-mono">{emp.matricula}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase">Check-in</p>
                    <p className="text-xl font-bold text-slate-700 font-mono">{checkIn}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 tracking-widest uppercase">Check-out</p>
                    <p className="text-xl font-bold text-slate-700 font-mono">{checkOut}</p>
                  </div>
                </div>
                <div className={`rounded-xl p-4 text-center ${isPos ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
                  <p className={`text-4xl font-black tracking-widest ${isPos ? "text-red-600" : "text-green-700"}`}>
                    {resultado}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setScreen({ id: "waiting" })}
                className="min-w-52 py-5 bg-slate-800 hover:bg-slate-700 text-white text-2xl font-black rounded-2xl transition-all tracking-widest"
              >
                OK
              </button>
            </div>
          )
        })()}
      </main>

      <BottomNav active="medico" />
    </div>
  )
}
