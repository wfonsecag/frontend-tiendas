import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminOnlyRoute from './components/AdminOnlyRoute'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import ProtectedRoute from './components/ProtectedRoute'
import ProtectedLayout from './components/ProtectedLayout'
import './App.css'

const TOKEN_KEY = 'token'
const savedToken = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : ''

function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(normalizedPayload)
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

function App() {
  const [token, setToken] = useState(savedToken || '')
  const [session, setSession] = useState(() => decodeToken(savedToken || ''))

  const handleLoginSuccess = (newToken) => {
    setToken(newToken)
    setSession(decodeToken(newToken))
    localStorage.setItem(TOKEN_KEY, newToken)
  }

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setSession(null)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
        <Route
          path="/login"
          element={token ? <Navigate to="/dashboard" replace /> : <LoginPage onLoginSuccess={handleLoginSuccess} />}
        />
        <Route
          element={
            <ProtectedRoute token={token}>
              <ProtectedLayout session={session} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage session={session} token={token} onLogout={handleLogout} />} />
          <Route path="/profile" element={<ProfilePage session={session} token={token} />} />
          <Route
            path="/admin/usuarios"
            element={
              <AdminOnlyRoute role={session?.role}>
                <AdminUsersPage token={token} />
              </AdminOnlyRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
