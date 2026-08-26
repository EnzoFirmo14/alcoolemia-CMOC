import { useState, useEffect, useRef } from "react"
import { PageHeader, BottomNav, useClock, Spinner, type Employee } from "../components/shared"
import { getEmployees, addEmployee, removeEmployee } from "../employeeStore"
import { getAccounts, addAccount, removeAccount, useCurrentUser, type UserAccount, type UserRole } from "../authStore"

const EMPTY: Omit<Employee, "nfcId"> & { nfcId: string } = {
  matricula: "",
  nome: "",
  empresa: "",
  setor: "",
  nfcId: "",
}

export default function Cadastro() {
  const { timeStr, dateStr } = useClock()
  const currentUser = useCurrentUser()
  const [activeTab, setActiveTab] = useState<"employees" | "users">("employees")

  // Employee State
  const [employees, setEmployees] = useState<Employee[]>(getEmployees)
  const [form, setForm] = useState({ ...EMPTY })
  const [nfcCapturing, setNfcCapturing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  // User Accounts State
  const [accounts, setAccounts] = useState<UserAccount[]>(getAccounts)
  const [userForm, setUserForm] = useState({
    username: "",
    name: "",
    role: "portaria" as UserRole,
    pinOrPassword: "",
  })
  const [userSaved, setUserSaved] = useState(false)

  // CSV Import Modal
  const [importModal, setImportModal] = useState(false)
  const [importText, setImportText] = useState("")
  const [importSuccess, setImportSuccess] = useState<number | null>(null)

  const nfcRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const refresh = () => {
      setEmployees(getEmployees())
      setAccounts(getAccounts())
    }
    window.addEventListener("employees-changed", refresh)
    window.addEventListener("bafometro-auth-changed", refresh)
    return () => {
      window.removeEventListener("employees-changed", refresh)
      window.removeEventListener("bafometro-auth-changed", refresh)
    }
  }, [])

  useEffect(() => {
    let buffer = ""
    let timer: ReturnType<typeof setTimeout>

    const flush = () => {
      const id = buffer.trim()
      buffer = ""
      if (id.length >= 6 && document.activeElement === nfcRef.current) {
        setForm((f) => ({ ...f, nfcId: id }))
        setNfcCapturing(false)
        nfcRef.current?.blur()
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement !== nfcRef.current) return
      if (e.key === "Enter") { e.preventDefault(); clearTimeout(timer); flush(); return }
      if (e.key.length === 1) {
        e.preventDefault()
        buffer += e.key
        clearTimeout(timer)
        timer = setTimeout(flush, 150)
      }
    }

    window.addEventListener("keydown", onKey, true)
    return () => { window.removeEventListener("keydown", onKey, true); clearTimeout(timer) }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.matricula || !form.nome) return

    setSaving(true)
    setTimeout(() => {
      addEmployee({ ...form })
      setEmployees(getEmployees())
      setForm({ ...EMPTY })
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }, 400)
  }

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userForm.username || !userForm.name || !userForm.pinOrPassword) return

    addAccount(userForm)
    setAccounts(getAccounts())
    setUserForm({ username: "", name: "", role: "portaria", pinOrPassword: "" })
    setUserSaved(true)
    setTimeout(() => setUserSaved(false), 2500)
  }

  const handleDeleteUser = (id: string) => {
    removeAccount(id)
    setAccounts(getAccounts())
  }

  const handleDelete = (matricula: string) => {
    removeEmployee(matricula)
    setEmployees(getEmployees())
    setDeleteTarget(null)
  }

  const handleEdit = (emp: Employee) => {
    setForm({ matricula: emp.matricula, nome: emp.nome, empresa: emp.empresa, setor: emp.setor, nfcId: emp.nfcId ?? "" })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleCSVImport = () => {
    if (!importText.trim()) return

    const lines = importText.split("\n").map((l) => l.trim()).filter(Boolean)
    let count = 0

    for (const line of lines) {
      if (line.toLowerCase().includes("matricula") || line.toLowerCase().includes("nome")) continue

      const parts = line.split(/[,;\t]/).map((p) => p.trim())
      if (parts.length >= 2) {
        const [matricula, nome, empresa = "BRF", setor = "GERAL", nfcId = ""] = parts
        addEmployee({
          matricula,
          nome: nome.toUpperCase(),
          empresa: empresa.toUpperCase(),
          setor: setor.toUpperCase(),
          nfcId,
        })
        count++
      }
    }

    setEmployees(getEmployees())
    setImportSuccess(count)
    setImportText("")
    setTimeout(() => {
      setImportSuccess(null)
      setImportModal(false)
    }, 2000)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      const text = evt.target?.result as string
      if (text) setImportText(text)
    }
    reader.readAsText(file)
  }

  const filtered = employees.filter((e) =>
    !search ||
    e.nome.toLowerCase().includes(search.toLowerCase()) ||
    e.matricula.includes(search) ||
    (e.nfcId ?? "").includes(search)
  )

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <PageHeader title="PAINEL DE CADASTRO & CONTAS" color="bg-[#2D1B69]" time={timeStr} date={dateStr} />

      <main className="flex-1 overflow-auto p-4 sm:p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab("employees")}
            className={`px-5 py-2.5 rounded-xl font-black text-xs tracking-wider transition-all flex items-center gap-2
              ${activeTab === "employees" ? "bg-[#2D1B69] text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50"}`}
          >
            <span>👤</span>
            <span>FUNCIONÁRIOS E CRACHÁS NFC</span>
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`px-5 py-2.5 rounded-xl font-black text-xs tracking-wider transition-all flex items-center gap-2
              ${activeTab === "users" ? "bg-slate-800 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50"}`}
          >
            <span>🔐</span>
            <span>CONTAS DE COLETORES (RBAC)</span>
          </button>
        </div>

        {/* ── TAB 1: EMPLOYEES ── */}
        {activeTab === "employees" && (
          <>
            {/* Form */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7">
              <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <h2 className="text-sm font-black text-slate-400 tracking-widest uppercase">
                  {form.matricula && employees.find((e) => e.matricula === form.matricula)
                    ? "EDITAR FUNCIONÁRIO"
                    : "NOVO FUNCIONÁRIO"}
                </h2>
                <button
                  onClick={() => setImportModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-lg transition-all tracking-wider"
                >
                  📥 IMPORTAR POR CSV / EXCEL
                </button>
              </div>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    MATRÍCULA <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={form.matricula}
                    onChange={(e) => setForm((f) => ({ ...f, matricula: e.target.value }))}
                    placeholder="Ex: 99300922"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 font-mono focus:outline-none focus:border-[#2D1B69] placeholder:text-slate-300 placeholder:font-normal"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    NOME COMPLETO <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={form.nome}
                    onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value.toUpperCase() }))}
                    placeholder="Ex: JOÃO DA SILVA"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69] placeholder:text-slate-300 placeholder:font-normal"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">EMPRESA</label>
                  <input
                    value={form.empresa}
                    onChange={(e) => setForm((f) => ({ ...f, empresa: e.target.value.toUpperCase() }))}
                    placeholder="Ex: CMOC"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69] placeholder:text-slate-300 placeholder:font-normal"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">SETOR</label>
                  <input
                    value={form.setor}
                    onChange={(e) => setForm((f) => ({ ...f, setor: e.target.value.toUpperCase() }))}
                    placeholder="Ex: TI"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69] placeholder:text-slate-300 placeholder:font-normal"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    ID DO CRACHÁ NFC
                  </label>
                  <div className="flex gap-3 items-stretch">
                    <div className="relative flex-1">
                      <input
                        ref={nfcRef}
                        value={form.nfcId}
                        readOnly
                        onFocus={() => setNfcCapturing(true)}
                        onBlur={() => setNfcCapturing(false)}
                        placeholder="Clique aqui e encoste o crachá no leitor..."
                        className={`w-full border-2 rounded-xl px-4 py-3 text-base font-bold font-mono focus:outline-none transition-all cursor-pointer
                          placeholder:text-slate-300 placeholder:font-normal
                          ${nfcCapturing
                            ? "border-[#2D1B69] bg-purple-50 text-[#2D1B69] animate-pulse"
                            : form.nfcId
                              ? "border-green-400 bg-green-50 text-green-700"
                              : "border-slate-200 text-slate-800"
                          }`}
                      />
                      {nfcCapturing && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-blue-600">
                          <Spinner size={16} />
                          <span className="text-xs font-black tracking-widest hidden sm:inline">AGUARDANDO...</span>
                        </div>
                      )}
                      {form.nfcId && !nfcCapturing && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-600 text-xs font-black tracking-widest">
                          ✓ CAPTURADO
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => { setForm((f) => ({ ...f, nfcId: "" })); nfcRef.current?.focus() }}
                      className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold rounded-xl transition-all text-sm"
                    >
                      LIMPAR
                    </button>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 flex gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-4 bg-[#2D1B69] hover:bg-[#3d2590] text-white text-lg font-black rounded-xl transition-all tracking-wider shadow-sm flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {saving && <Spinner size={24} />}
                    <span>
                      {employees.find((e) => e.matricula === form.matricula) ? "SALVAR ALTERAÇÕES" : "CADASTRAR FUNCIONÁRIO"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...EMPTY })}
                    className="px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                  >
                    LIMPAR
                  </button>
                </div>
              </form>

              {saved && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-xl px-5 py-3 text-green-700 font-black tracking-wide fade-up">
                  ✓ Funcionário salvo com sucesso!
                </div>
              )}
            </div>

            {/* List */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 gap-4 flex-wrap">
                <h2 className="text-sm font-black text-slate-900 tracking-widest">
                  FUNCIONÁRIOS CADASTRADOS <span className="text-slate-400 font-mono ml-2">{employees.length}</span>
                </h2>
                <input
                  type="text"
                  placeholder="Buscar por nome, matrícula ou NFC..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 w-72 focus:outline-none focus:border-[#2D1B69]"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      {["Matrícula", "Nome", "Empresa", "Setor", "ID do Crachá NFC", "Ações"].map((h) => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-black text-slate-400 tracking-widest uppercase whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((emp) => (
                      <tr key={emp.matricula} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4 font-mono font-black text-[#2D1B69]">{emp.matricula}</td>
                        <td className="px-5 py-4 font-bold text-slate-900">{emp.nome}</td>
                        <td className="px-5 py-4 text-slate-600 font-medium">{emp.empresa}</td>
                        <td className="px-5 py-4 text-slate-600 font-medium">{emp.setor}</td>
                        <td className="px-5 py-4">
                          {emp.nfcId ? (
                            <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold">{emp.nfcId}</span>
                          ) : (
                            <span className="text-slate-300 text-xs font-bold">Sem crachá</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(emp)}
                              className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-[#2D1B69] text-xs font-black rounded-lg transition-all tracking-wider"
                            >
                              EDITAR
                            </button>
                            <button
                              onClick={() => setDeleteTarget(emp.matricula)}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-black rounded-lg transition-all tracking-wider"
                            >
                              EXCLUIR
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ── TAB 2: USER ACCOUNTS (RBAC) ── */}
        {activeTab === "users" && (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7">
              <h2 className="text-sm font-black text-slate-400 tracking-widest uppercase mb-6">
                CRIAR NOVA CONTA DE OPERADOR / COLETOR
              </h2>

              <form onSubmit={handleUserSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    NOME DO OPERADOR <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={userForm.name}
                    onChange={(e) => setUserForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Ex: Carlos Silva (Portaria P2)"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    NOME DE USUÁRIO (LOGIN) <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={userForm.username}
                    onChange={(e) => setUserForm((f) => ({ ...f, username: e.target.value }))}
                    placeholder="Ex: portaria2"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 font-mono focus:outline-none focus:border-[#2D1B69]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    PERFIL DE ACESSO (ROLE) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm((f) => ({ ...f, role: e.target.value as UserRole }))}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 focus:outline-none focus:border-[#2D1B69] bg-white"
                  >
                    <option value="portaria">Coletor da Portaria (Check-in Apenas)</option>
                    <option value="medico">Coletor Serviço Médico (Check-out/Bafômetro)</option>
                    <option value="admin">Administrador / Gestor SSMA (Acesso Total)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-2">
                    SENHA OU PIN DE ACESSO <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={userForm.pinOrPassword}
                    onChange={(e) => setUserForm((f) => ({ ...f, pinOrPassword: e.target.value }))}
                    placeholder="Ex: 1234"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-800 font-mono focus:outline-none focus:border-[#2D1B69]"
                    required
                  />
                </div>

                <div className="col-span-1 sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white text-lg font-black rounded-xl transition-all tracking-wider shadow-sm"
                  >
                    CRIAR CONTA DE ACESSO
                  </button>
                </div>
              </form>

              {userSaved && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-xl px-5 py-3 text-green-700 font-black tracking-wide fade-up">
                  ✓ Nova conta de usuário criada com sucesso!
                </div>
              )}
            </div>

            {/* List User Accounts */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-900 tracking-widest">
                  CONTAS DE OPERADORES CADASTRADAS ({accounts.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      {["Usuário", "Nome do Operador", "Perfil de Acesso", "Ações"].map((h) => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-black text-slate-400 tracking-widest uppercase whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((acc) => (
                      <tr key={acc.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4 font-mono font-black text-[#2D1B69]">{acc.username}</td>
                        <td className="px-5 py-4 font-bold text-slate-900">{acc.name}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase
                              ${acc.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : acc.role === "medico"
                                  ? "bg-purple-100 text-[#2D1B69]"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                          >
                            {acc.role === "admin" ? "ADMIN / GESTOR" : acc.role === "medico" ? "COLETOR MÉDICO" : "COLETOR PORTARIA"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {currentUser?.id !== acc.id ? (
                            <button
                              onClick={() => handleDeleteUser(acc.id)}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-black rounded-lg transition-all tracking-wider"
                            >
                              REMOVER CONTA
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 font-bold italic">Sessão Atual</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* CSV Import Modal */}
      {importModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 fade-up space-y-4">
            <h2 className="text-2xl font-black text-slate-900">IMPORTAR FUNCIONÁRIOS EM LOTE</h2>
            <p className="text-xs text-slate-500 font-medium">
              Cole linhas no formato: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[#2D1B69]">matricula, nome, empresa, setor, nfcId</code> ou selecione um arquivo CSV.
            </p>

            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs tracking-wider"
              >
                📁 SELECIONAR ARQUIVO .CSV
              </button>
            </div>

            <textarea
              rows={6}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={"123456, JOAO SILVA, BRF, PRODUCAO, 00270584711361\n654321, ANA FERREIRA, BRF, LOGISTICA, 00270584711364"}
              className="w-full border-2 border-slate-200 rounded-xl p-3 font-mono text-xs text-slate-800 focus:outline-none focus:border-[#2D1B69]"
            />

            {importSuccess !== null && (
              <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-xl text-sm font-bold text-center">
                ✓ {importSuccess} funcionários importados com sucesso!
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setImportModal(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm"
              >
                CANCELAR
              </button>
              <button
                onClick={handleCSVImport}
                disabled={!importText.trim()}
                className="flex-1 py-3 bg-[#2D1B69] hover:bg-[#3d2590] disabled:opacity-50 text-white font-black rounded-xl text-sm tracking-wider"
              >
                IMPORTAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete employee modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-8">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10 text-center fade-up">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">CONFIRMAR EXCLUSÃO?</h2>
            <p className="text-slate-500 font-medium mb-2">
              Funcionário: <span className="font-black text-slate-800">
                {employees.find((e) => e.matricula === deleteTarget)?.nome}
              </span>
            </p>
            <p className="text-sm text-slate-400 mb-8">Esta ação não pode ser desfeita.</p>
            <div className="flex gap-4">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-lg rounded-2xl transition-all"
              >
                CANCELAR
              </button>
              <button
                onClick={() => handleDelete(deleteTarget)}
                className="flex-1 py-4 bg-red-600 hover:bg-red-500 text-white font-black text-lg rounded-2xl transition-all"
              >
                EXCLUIR
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav active="cadastro" />
    </div>
  )
}
