import { useState } from "react"
import { useAttendanceRecords } from "../attendanceStore"
import { PageHeader, BottomNav, useClock } from "../components/shared"

const HEADERS = ["Data", "Check-in", "Check-out", "Matrícula", "Nome", "Empresa", "Setor", "Resultado", "Portaria", "Serv. Médico"]

export default function Historico() {
  const { timeStr, dateStr } = useClock()
  const [search, setSearch] = useState("")
  const [filterRes, setFilterRes] = useState("TODOS")

  const records = useAttendanceRecords()

  const filtered = records.filter((r) => {
    if (filterRes === "POSITIVO" && r.resultado !== "POSITIVO") return false
    if (filterRes === "NEGATIVO" && r.resultado !== "NEGATIVO") return false
    if (filterRes === "PENDENTE" && r.status !== "AGUARDANDO") return false
    if (search && !r.nome.includes(search.toUpperCase()) && !r.matricula.includes(search)) return false
    return true
  })

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="HISTÓRICO" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />

      <main className="flex-1 overflow-auto p-6 space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <input
            type="text"
            placeholder="Pesquisar por matrícula ou nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 w-72 focus:outline-none focus:border-[#2D1B69] bg-white"
          />

          <div className="flex gap-2">
            {["TODOS", "NEGATIVO", "POSITIVO", "PENDENTE"].map((f) => (
              <button
                key={f}
                onClick={() => setFilterRes(f)}
                className={`px-4 py-2 rounded-lg text-xs font-black tracking-wider transition-all
                  ${filterRes === f
                    ? f === "POSITIVO" ? "bg-red-600 text-white"
                      : f === "NEGATIVO" ? "bg-green-600 text-white"
                      : f === "PENDENTE" ? "bg-amber-500 text-white"
                      : "bg-[#2D1B69] text-white"
                    : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
              >
                {f}
              </button>
            ))}
          </div>

          <p className="text-sm font-bold text-slate-400 ml-auto">{filtered.length} registros</p>

          <button className="flex items-center gap-2 px-5 py-3 bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-slate-700 transition-all tracking-wider">
            ↓ EXPORTAR EXCEL
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                {HEADERS.map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-black text-slate-400 tracking-widest uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id || i} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-slate-500 text-xs whitespace-nowrap">{r.data}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-700">{r.checkIn}</td>
                  <td className="px-4 py-3 font-mono text-slate-500">{r.checkOut || "—"}</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#2D1B69]">{r.matricula}</td>
                  <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">{r.nome}</td>
                  <td className="px-4 py-3 text-slate-600">{r.empresa}</td>
                  <td className="px-4 py-3 text-slate-600">{r.setor}</td>
                  <td className="px-4 py-3">
                    {r.resultado ? (
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-black tracking-wider
                        ${r.resultado === "POSITIVO" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                        {r.resultado}
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-0.5 rounded text-xs font-black tracking-wider bg-amber-100 text-amber-700">
                        PEND.
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">P1</td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">SM1</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <BottomNav active="historico" />
    </div>
  )
}
