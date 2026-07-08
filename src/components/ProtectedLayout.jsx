import { NavLink, Outlet, useNavigate } from 'react-router-dom'

function ProtectedLayout({ session, onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <header className="top-nav">
        <div className="top-nav__brand">
          <span className="top-nav__badge">Tiendas</span>
          <div>
            <strong>Panel interno</strong>
            <p>{session?.email || 'Usuario autenticado'}</p>
          </div>
        </div>

        <nav className="top-nav__links" aria-label="Navegación principal">
          <NavLink to="/dashboard" className={({ isActive }) => `top-nav__link ${isActive ? 'active' : ''}`}>
            Dashboard
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `top-nav__link ${isActive ? 'active' : ''}`}>
            Perfil
          </NavLink>
          {session?.role === 'admin' && (
            <NavLink to="/admin/usuarios" className={({ isActive }) => `top-nav__link ${isActive ? 'active' : ''}`}>
              Usuarios
            </NavLink>
          )}
          <button type="button" onClick={handleLogout} className="top-nav__logout">
            Cerrar sesión
          </button>
        </nav>
      </header>

      <Outlet />
    </>
  )
}

export default ProtectedLayout