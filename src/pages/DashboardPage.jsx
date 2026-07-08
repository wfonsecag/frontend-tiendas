import { useNavigate } from 'react-router-dom'
import Dashboard from '../components/Dashboard'

function DashboardPage({ session, token, onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Dashboard session={session} token={token} onLogout={handleLogout} />
      </section>
    </main>
  )
}

export default DashboardPage