import { useEffect, useState } from 'react'

function Dashboard({ session, token, onLogout }) {
  const [ordenes, setOrdenes] = useState([])
  const [loadingOrdenes, setLoadingOrdenes] = useState(true)
  const [ordenesError, setOrdenesError] = useState('')

  useEffect(() => {
    const cargarOrdenes = async () => {
      try {
        setLoadingOrdenes(true)
        setOrdenesError('')

        const response = await fetch('/api/ordenes/mis-ordenes', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()

        if (!response.ok) {
          setOrdenesError(data.error || 'No se pudieron cargar las ordenes')
          setOrdenes([])
          return
        }

        setOrdenes(data.ordenes || [])
      } catch (error) {
        setOrdenesError('No se pudo conectar al backend para leer tus ordenes')
        console.error(error)
      } finally {
        setLoadingOrdenes(false)
      }
    }

    if (token) {
      cargarOrdenes()
    }
  }, [token])

  return (
    <>
      <p className="step success-step">Sesión activa</p>
      <h1>Panel privado</h1>
      <p className="description">Aquí ves tu resumen de actividad y tus órdenes recientes.</p>

      <div className="session-box">
        <p><strong>Email:</strong> {session?.email || 'No disponible'}</p>
        <p><strong>Rol:</strong> {session?.role || 'cliente'}</p>
        <p><strong>Expira:</strong> {session?.exp ? new Date(session.exp * 1000).toLocaleString() : 'No disponible'}</p>
      </div>

      <section className="orders-section">
        <h2>Mis órdenes</h2>

        {loadingOrdenes && <p className="message neutral">Cargando órdenes...</p>}
        {ordenesError && <p className="message error">{ordenesError}</p>}

        {!loadingOrdenes && !ordenesError && ordenes.length === 0 && (
          <p className="message neutral">Aún no tienes órdenes registradas.</p>
        )}

        {!loadingOrdenes && !ordenesError && ordenes.length > 0 && (
          <ul className="orders-lista">
            {ordenes.map((orden) => (
              <li key={orden.id} className="order-item">
                <div>
                  <strong>Orden #{orden.id}</strong>
                  <p>Estado: {orden.estado}</p>
                  <p>Total: ${Number(orden.total).toFixed(2)}</p>
                </div>
                <div>
                  <p>Items: {orden.items_total}</p>
                  <p>Fecha: {new Date(orden.created_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="actions-row">
        <button type="button" onClick={onLogout} className="secondary-button">
          Cerrar sesión
        </button>
      </div>

      <div className="message success">
        <p>Bienvenido de nuevo.</p>
      </div>
    </>
  )
}

export default Dashboard