import { createBrowserRouter, redirect } from "react-router"
import Login from "./pages/Login"
import Portaria from "./pages/Portaria"
import Medico from "./pages/Medico"
import Dashboard from "./pages/Dashboard"
import Relatorios from "./pages/Relatorios"
import Historico from "./pages/Historico"
import Cadastro from "./pages/Cadastro"
import { getCurrentUser } from "./authStore"

function requireAuth(allowedRoles?: string[]) {
  const user = getCurrentUser()
  if (!user) {
    throw redirect("/login")
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "portaria") throw redirect("/portaria")
    if (user.role === "medico") throw redirect("/medico")
    throw redirect("/dashboard")
  }
  return null
}

export const router = createBrowserRouter([
  {
    path: "/",
    loader: () => {
      const user = getCurrentUser()
      if (!user) return redirect("/login")
      if (user.role === "portaria") return redirect("/portaria")
      if (user.role === "medico") return redirect("/medico")
      return redirect("/dashboard")
    },
  },
  {
    path: "/login",
    Component: Login,
    loader: () => {
      const user = getCurrentUser()
      if (user) {
        if (user.role === "portaria") return redirect("/portaria")
        if (user.role === "medico") return redirect("/medico")
        return redirect("/dashboard")
      }
      return null
    },
  },
  {
    path: "/portaria",
    Component: Portaria,
    loader: () => requireAuth(["portaria", "admin"]),
  },
  {
    path: "/medico",
    Component: Medico,
    loader: () => requireAuth(["medico", "admin"]),
  },
  {
    path: "/dashboard",
    Component: Dashboard,
    loader: () => requireAuth(["admin"]),
  },
  {
    path: "/relatorios",
    Component: Relatorios,
    loader: () => requireAuth(["admin"]),
  },
  {
    path: "/historico",
    Component: Historico,
    loader: () => requireAuth(["admin"]),
  },
  {
    path: "/cadastro",
    Component: Cadastro,
    loader: () => requireAuth(["admin"]),
  },
])
