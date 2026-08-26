import { useState } from "react"
import { PageHeader, BottomNav, useClock } from "../components/shared"

export default function Relatorios() {
  const { timeStr, dateStr } = useClock()
  const [dateFrom, setDateFrom] = useState("2026-08-24")
  const [dateTo, setDateTo] = useState("2026-08-24")
  const [turno, setTurno] = useState("")
  const [empresa, setEmpresa] = useState("")
  const [selected, setSelected] = useState<number | null>(null)

  const tipos = [
    { label: "Atendimentos do dia", icon: "📅" },
    { label: "Funcionários pendentes", icon: "⏳" },
    { label: "Atendimentos concluídos", icon: "✅" },
    { label: "Resultados positivos", icon: "🔴" },
    { label: "Resultados negativos", icon: "🟢" },
    { label: "Relatório por setor", icon: "🏢" },
    { label: "Relatório por turno", icon: "🔄" },
    { label: "Histórico completo", icon: "🕐" },
  ]

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="RELATÓRIOS" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />

      <main className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-5">

          {/* Período */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
            <h2 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-4">PERÍODO</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">DATA INICIAL</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69]"
                />
              </div>
              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">DATA FINAL</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69]"
                />
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
            <h2 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-4">FILTROS</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">TURNO</label>
                <select value={turno} onChange={(e) => setTurno(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-700 focus:outline-none focus:border-[#2D1B69] bg-white">
                  <option value="">Todos</option>
                  <option>1º Turno</option>
                  <option>2º Turno</option>
                  <option>3º Turno</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">EMPRESA</label>
                <select value={empresa} onChange={(e) => setEmpresa(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-700 focus:outline-none focus:border-[#2D1B69] bg-white">
                  <option value="">Todas</option>
                  <option>BRF</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">STATUS</label>
                <select className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-700 focus:outline-none focus:border-[#2D1B69] bg-white">
                  <option value="">Todos</option>
                  <option>AGUARDANDO</option>
                  <option>CONCLUÍDO</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tipo */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
            <h2 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-4">TIPO DE RELATÓRIO</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {tipos.map((t, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(i)}
                  className={`flex items-center gap-3 px-5 py-4 rounded-xl border-2 text-left transition-all
                    ${selected === i
                      ? "border-[#2D1B69] bg-purple-50 text-[#2D1B69]"
                      : "border-slate-100 bg-slate-50 text-slate-700 hover:border-purple-200"
                    }`}
                >
                  <span className="text-xl">{t.icon}</span>
                  <span className="font-bold text-sm">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button className="w-full py-5 bg-[#2D1B69] hover:bg-[#3d2590] text-white text-xl font-black rounded-2xl transition-all tracking-widest shadow-lg">
            GERAR RELATÓRIO
          </button>
        </div>
      </main>

      <BottomNav active="relatorios" />
    </div>
  )
}
