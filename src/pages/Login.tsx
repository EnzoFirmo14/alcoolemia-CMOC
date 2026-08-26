import { useState } from "react"
import { useNavigate } from "react-router"
import { login, type UserRole } from "../authStore"
import { Spinner, PageHeader, useClock } from "../components/shared"

export default function Login() {
  const navigate = useNavigate()
  const { timeStr, dateStr } = useClock()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) {
      setError("Preencha todos os campos!")
      return
    }

    setLoading(true)
    setError("")

    setTimeout(() => {
      const result = login(username, password)
      setLoading(false)

      if (result.success && result.user) {
        redirectToRole(result.user.role)
      } else {
        setError(result.error || "Erro ao realizar login.")
      }
    }, 400)
  }

  const handleQuickLogin = (role: UserRole) => {
    setLoading(true)
    setError("")

    setTimeout(() => {
      let u = "portaria"
      let p = "1234"
      if (role === "medico") {
        u = "medico"
        p = "1234"
      } else if (role === "admin") {
        u = "admin"
        p = "admin123"
      }

      const result = login(u, p)
      setLoading(false)

      if (result.success && result.user) {
        redirectToRole(result.user.role)
      }
    }, 300)
  }

  const redirectToRole = (role: UserRole) => {
    if (role === "portaria") {
      navigate("/portaria", { replace: true })
    } else if (role === "medico") {
      navigate("/medico", { replace: true })
    } else {
      navigate("/dashboard", { replace: true })
    }
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="SISTEMA BAFÔMETRO" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />


      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 overflow-auto">
        <div className="w-full max-w-md fade-up">

          {/* Logo / Branding */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center shadow-lg mb-4 border-2 border-purple-100">
              <img src="/cmoc-logo.jpg" alt="CMOC" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wide">ACESSO AO SISTEMA</h1>
            <p className="text-xs font-semibold text-slate-400 tracking-widest uppercase mt-1">
              CMOC — Controle de Acesso &amp; Saúde
            </p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                  USUÁRIO / OPERADOR
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    setError("")
                  }}
                  placeholder="Ex: portaria, medico ou admin"
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69] transition-all placeholder:text-slate-300 placeholder:font-normal"
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                  SENHA OU PIN
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError("")
                  }}
                  placeholder="••••••••"
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold font-mono text-slate-800 focus:outline-none focus:border-[#2D1B69] transition-all placeholder:text-slate-300 placeholder:font-normal"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-xs font-bold text-center">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#2D1B69] hover:bg-[#3d2590] active:bg-[#1e1247] text-white font-black text-lg rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 tracking-wider"
              >
                {loading ? <Spinner size={24} /> : "ENTRAR NO SISTEMA"}
              </button>
            </form>

            {/* Divider */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-[11px] font-black text-slate-400 tracking-widest uppercase text-center mb-3">
                ENTRADA RÁPIDA (DEMONSTRAÇÃO)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleQuickLogin("portaria")}
                  disabled={loading}
                  className="py-3 px-2 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-[#2D1B69] rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  <span>Portaria</span>
                </button>

                <button
                  onClick={() => handleQuickLogin("medico")}
                  disabled={loading}
                  className="py-3 px-2 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-[#2D1B69] rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                  <span>Médico</span>
                </button>

                <button
                  onClick={() => handleQuickLogin("admin")}
                  disabled={loading}
                  className="py-3 px-2 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-[#2D1B69] rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                  <span>Gestor</span>
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-5 font-medium text-center">
            CMOC — Segurança do Trabalho &amp; Medicina Ocupacional
          </p>
        </div>
      </main>
    </div>
  )
}
