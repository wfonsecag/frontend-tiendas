function ProfilePage({ session }) {
  return (
    <main className="login-page">
      <section className="login-card">
        <p className="step success-step">Perfil</p>
        <h1>Mi cuenta</h1>
        <p className="description">Tus datos principales y estado de sesión en un solo lugar.</p>

        <div className="session-box profile-box">
          <p><strong>ID:</strong> {session?.id || 'No disponible'}</p>
          <p><strong>Email:</strong> {session?.email || 'No disponible'}</p>
          <p><strong>Rol:</strong> {session?.role || 'cliente'}</p>
          <p><strong>Emitido:</strong> {session?.iat ? new Date(session.iat * 1000).toLocaleString() : 'No disponible'}</p>
          <p><strong>Expira:</strong> {session?.exp ? new Date(session.exp * 1000).toLocaleString() : 'No disponible'}</p>
        </div>
      </section>
    </main>
  )
}

export default ProfilePage