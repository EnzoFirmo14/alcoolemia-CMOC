import { useState, useEffect } from "react"

export type UserRole = "portaria" | "medico" | "admin"

export interface UserAccount {
  id: string
  username: string
  name: string
  role: UserRole
  pinOrPassword: string
  createdAt: number
}

const ACCOUNTS_KEY = "bafometro_user_accounts"
const SESSION_KEY = "bafometro_current_session"
const AUTH_EVENT = "bafometro-auth-changed"

const DEFAULT_ACCOUNTS: UserAccount[] = [
  {
    id: "acc_portaria",
    username: "portaria",
    name: "Operador Portaria P1",
    role: "portaria",
    pinOrPassword: "1234",
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: "acc_medico",
    username: "medico",
    name: "Dra. Juliana (Médica)",
    role: "medico",
    pinOrPassword: "1234",
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: "acc_admin",
    username: "admin",
    name: "Gestor SSMA / TI",
    role: "admin",
    pinOrPassword: "admin123",
    createdAt: Date.now() - 86400000 * 10,
  },
]

export function getAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (raw) return JSON.parse(raw) as UserAccount[]
  } catch {}
  saveAccounts(DEFAULT_ACCOUNTS)
  return DEFAULT_ACCOUNTS
}

export function saveAccounts(accounts: UserAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  } catch {}
  notifyAuthChange()
}

export function addAccount(acc: Omit<UserAccount, "id" | "createdAt">): UserAccount {
  const accounts = getAccounts()
  const newAcc: UserAccount = {
    ...acc,
    id: `acc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: Date.now(),
  }
  const updated = [...accounts, newAcc]
  saveAccounts(updated)
  return newAcc
}

export function removeAccount(id: string): void {
  const accounts = getAccounts().filter((a) => a.id !== id)
  saveAccounts(accounts)
}

export function getCurrentUser(): UserAccount | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw) as UserAccount
  } catch {}
  return null
}

export function login(username: string, pinOrPassword: string, remember: boolean = false): { success: boolean; user?: UserAccount; error?: string } {
  const accounts = getAccounts()
  const user = accounts.find(
    (a) => a.username.toLowerCase() === username.trim().toLowerCase() && a.pinOrPassword === pinOrPassword.trim()
  )

  if (!user) {
    return { success: false, error: "Usuário ou senha/PIN incorretos!" }
  }

  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    }
  } catch {}

  notifyAuthChange()
  return { success: true, user }
}

export function logout(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(SESSION_KEY)
  } catch {}
  notifyAuthChange()
}

function notifyAuthChange(): void {
  window.dispatchEvent(new CustomEvent(AUTH_EVENT))
}

export function subscribeAuth(callback: () => void): () => void {
  const handler = () => callback()
  window.addEventListener(AUTH_EVENT, handler)
  window.addEventListener("storage", handler)
  return () => {
    window.removeEventListener(AUTH_EVENT, handler)
    window.removeEventListener("storage", handler)
  }
}

export function useCurrentUser(): UserAccount | null {
  const [user, setUser] = useState<UserAccount | null>(getCurrentUser)

  useEffect(() => {
    const unsubscribe = subscribeAuth(() => {
      setUser(getCurrentUser())
    })
    return unsubscribe
  }, [])

  return user
}
