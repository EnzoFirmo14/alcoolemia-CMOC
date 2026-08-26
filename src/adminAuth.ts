const PIN_KEY = "bafometro_admin_pin"
const AUTH_SESSION_KEY = "bafometro_admin_auth"
const DEFAULT_PIN = "1234"

export function getAdminPin(): string {
  try {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN
  } catch {
    return DEFAULT_PIN
  }
}

export function setAdminPin(newPin: string): void {
  try {
    localStorage.setItem(PIN_KEY, newPin)
  } catch {}
}

export function isAdminAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(AUTH_SESSION_KEY) === "true"
  } catch {
    return false
  }
}

export function authenticateAdmin(pin: string): boolean {
  const currentPin = getAdminPin()
  if (pin === currentPin) {
    try {
      sessionStorage.setItem(AUTH_SESSION_KEY, "true")
    } catch {}
    return true
  }
  return false
}

export function logoutAdmin(): void {
  try {
    sessionStorage.removeItem(AUTH_SESSION_KEY)
  } catch {}
}
