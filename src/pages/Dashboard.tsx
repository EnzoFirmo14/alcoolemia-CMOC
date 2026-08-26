import { useState } from "react"
import { useAttendanceRecords } from "../attendanceStore"
import { PageHeader, BottomNav, EmptyState, useClock } from "../components/shared"

export default function Dashboard() {
  const { timeStr, dateStr } = useClock()
  const [filterStatus, setFilterStatus] = useState("TODOS")
  const [search, setSearch] = useState("")

  const allRecords = useAttendanceRecords()

  const records = allRecords.filter((r) => {
    if (filterStatus !== "TODOS" && r.status !== filterStatus) return false
    if (search && !r.nome.includes(search.toUpperCase()) && !r.matricula.includes(search)) return false
    return true
  })

  const total = Math.max(8, allRecords.length)
  const checkins = allRecords.length
  const concluidos = allRecords.filter((r) => r.status === "CONCLUÍDO").length
  const pendentes = allRecords.filter((r) => r.status === "AGUARDANDO").length
  const positivos = allRecords.filter((r) => r.resultado === "POSITIVO").length

  const kpis = [
    { label: "TOTAL SORTEADOS", value: total, trend: "Meta do turno", bg: "bg-slate-800" },
    { label: "CHECK-INS", value: checkins, trend: "↑ +2 vs ontem", bg: "bg-[#2D1B69]" },
    { label: "CONCLUÍDOS", value: concluidos, trend: "↑ 100% no prazo", bg: "bg-green-700" },
    { label: "PENDENTES", value: pendentes, trend: pendentes > 0 ? "⚠️ Atendimento necessário" : "✓ Zerado", bg: "bg-amber-600" },
    { label: "POSITIVOS", value: positivos, trend: positivos > 0 ? "🚨 Alerta de SSMA" : "✓ 0 Alertas", bg: "bg-red-600" },
  ]

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="PAINEL DE CONTROLE" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />

      <main className="flex-1 overflow-auto p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {kpis.map((k) => (
            <div key={k.label} className={`${k.bg} rounded-2xl p-4 sm:p-5 text-center shadow-sm flex flex-col justify-between`}>
              <p className="text-3xl sm:text-5xl font-black text-white">{k.value}</p>
              <div>
                <p className="text-[10px] sm:text-xs font-bold tracking-widest text-white/80 mt-1 uppercase">{k.label}</p>
                <p className="text-[10px] font-semibold text-white/60 mt-1">{k.trend}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 gap-4 flex-wrap">
            <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-widest">FUNCIONÁRIOS DO DIA</h2>

            <div className="flex items-center gap-3 flex-wrap">
              <input
                type="text"
                placeholder="Nome ou matrícula..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 w-48 sm:w-56 focus:outline-none focus:border-[#2D1B69]"
              />
              <div className="flex gap-2">
                {["TODOS", "AGUARDANDO", "CONCLUÍDO"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilterStatus(s)}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all
                      ${filterStatus === s
                        ? s === "AGUARDANDO" ? "bg-amber-500 text-white"
                          : s === "CONCLUÍDO" ? "bg-green-600 text-white"
                          : "bg-[#2D1B69] text-white"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-700 transition-all tracking-wider">
                ↓ EXCEL
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {records.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    {["Matrícula", "Nome", "Empresa", "Setor", "Check-in", "Check-out", "Resultado", "Status", "Aguardando"].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-black text-slate-400 tracking-widest uppercase whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={r.id || i} className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${r.status === "AGUARDANDO" ? "bg-amber-50/40" : ""}`}>
                      <td className="px-5 py-4 font-mono font-bold text-[#2D1B69]">{r.matricula}</td>
                      <td className="px-5 py-4 font-bold text-slate-900">{r.nome}</td>
                      <td className="px-5 py-4 text-slate-600">{r.empresa}</td>
                      <td className="px-5 py-4 text-slate-600">{r.setor}</td>
                      <td className="px-5 py-4 font-mono text-slate-700">{r.checkIn}</td>
                      <td className="px-5 py-4 font-mono text-slate-500">{r.checkOut || "—"}</td>
                      <td className="px-5 py-4">
                        {r.resultado ? (
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-black tracking-wider
                            ${r.resultado === "POSITIVO" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                            {r.resultado}
                          </span>
                        ) : <span className="text-slate-300 font-bold">—</span>}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-black tracking-wider
                          ${r.status === "AGUARDANDO" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-slate-400 font-bold">{r.tempo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState message="Nenhum funcionário encontrado para os filtros selecionados." />
            )}
          </div>
        </div>
      </main>

      <BottomNav active="dashboard" />
    </div>
  )
}
