import { useEffect, useState } from 'react'

function AdminUsersPage({ token }) {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [formNombre, setFormNombre] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [formRole, setFormRole] = useState('cliente')
  const [creating, setCreating] = useState(false)
  const [success, setSuccess] = useState('')
  const [searchText, setSearchText] = useState('')
  const [roleFilter, setRoleFilter] = useState('todos')

  const cargarUsuarios = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch('/api/usuarios', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'No se pudieron cargar los usuarios')
        setUsuarios([])
        return
      }

      setUsuarios(data.usuarios || [])
    } catch (fetchError) {
      setError('No se pudo conectar al backend para leer usuarios')
      console.error(fetchError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const limpiarFormulario = () => {
    setFormNombre('')
    setFormEmail('')
    setFormPassword('')
    setFormRole('cliente')
    setEditingId(null)
  }

  const prepararEdicion = (usuario) => {
    setError('')
    setSuccess('')
    setEditingId(usuario.id)
    setFormNombre(usuario.nombre)
    setFormEmail(usuario.email)
    setFormPassword('')
    setFormRole(usuario.role)
  }

  const crearUsuario = async (event) => {
    event.preventDefault()

    try {
      setCreating(true)
      setError('')
      setSuccess('')

      const esEdicion = editingId !== null
      const url = esEdicion ? `/api/usuarios/${editingId}` : '/api/usuarios'
      const method = esEdicion ? 'PUT' : 'POST'

      if (!formNombre.trim() || !formEmail.trim()) {
        setError('Nombre y email son obligatorios')
        return
      }

      if (!esEdicion && !formPassword.trim()) {
        setError('La contraseña es obligatoria para crear usuarios')
        return
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: formNombre,
          email: formEmail,
          password: formPassword,
          role: formRole,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || (esEdicion ? 'No se pudo actualizar el usuario' : 'No se pudo crear el usuario'))
        return
      }

      setSuccess(
        esEdicion
          ? `Usuario ${data.usuario.email} actualizado correctamente`
          : `Usuario ${data.usuario.email} creado correctamente`,
      )
      limpiarFormulario()
      await cargarUsuarios()
    } catch (createError) {
      setError('No se pudo conectar al backend para guardar el usuario')
      console.error(createError)
    } finally {
      setCreating(false)
    }
  }

  const actualizarRol = async (usuarioId, role) => {
    try {
      setSavingId(usuarioId)
      setError('')

      const response = await fetch(`/api/usuarios/${usuarioId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'No se pudo actualizar el rol')
        return
      }

      setUsuarios((current) =>
        current.map((usuario) =>
          usuario.id === usuarioId ? { ...usuario, role: data.usuario.role } : usuario,
        ),
      )
    } catch (updateError) {
      setError('No se pudo actualizar el rol del usuario')
      console.error(updateError)
    } finally {
      setSavingId(null)
    }
  }

  const eliminarUsuario = async (usuarioId) => {
    const usuario = usuarios.find((item) => item.id === usuarioId)
    const confirmar = window.confirm(`¿Eliminar a ${usuario?.nombre || 'este usuario'}?`)

    if (!confirmar) {
      return
    }

    try {
      setDeletingId(usuarioId)
      setError('')
      setSuccess('')

      const response = await fetch(`/api/usuarios/${usuarioId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'No se pudo eliminar el usuario')
        return
      }

      setUsuarios((current) => current.filter((item) => item.id !== usuarioId))
      setSuccess(`Usuario ${data.usuario.email} eliminado correctamente`)
    } catch (deleteError) {
      setError('No se pudo conectar al backend para eliminar usuario')
      console.error(deleteError)
    } finally {
      setDeletingId(null)
    }
  }

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const texto = searchText.trim().toLowerCase()
    const coincideTexto =
      !texto ||
      usuario.nombre.toLowerCase().includes(texto) ||
      usuario.email.toLowerCase().includes(texto)
    const coincideRol = roleFilter === 'todos' || usuario.role === roleFilter

    return coincideTexto && coincideRol
  })

  return (
    <main className="login-page">
      <section className="login-card admin-card">
        <p className="step success-step">Administración</p>
        <h1>Usuarios y roles</h1>
        <p className="description">Gestiona cuentas, roles y accesos desde este panel.</p>

        <form className="admin-create-form" onSubmit={crearUsuario}>
          <h2>{editingId ? 'Editar usuario' : 'Crear usuario'}</h2>
          <div className="admin-create-grid">
            <label>
              Nombre
              <input
                type="text"
                value={formNombre}
                onChange={(event) => setFormNombre(event.target.value)}
                placeholder="Nombre completo"
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={formEmail}
                onChange={(event) => setFormEmail(event.target.value)}
                placeholder="correo@dominio.com"
              />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={formPassword}
                onChange={(event) => setFormPassword(event.target.value)}
                placeholder={editingId ? 'Dejar vacío para no cambiarla' : 'Clave temporal'}
              />
            </label>
            <label>
              Rol
              <select value={formRole} onChange={(event) => setFormRole(event.target.value)}>
                <option value="cliente">cliente</option>
                <option value="admin">admin</option>
              </select>
            </label>
          </div>

          <button type="submit" disabled={creating} className="admin-create-button">
            {creating ? (editingId ? 'Guardando...' : 'Creando...') : editingId ? 'Guardar cambios' : 'Crear usuario'}
          </button>
          {editingId && (
            <button type="button" className="secondary-button admin-cancel-button" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </form>

        <div className="admin-filters">
          <label>
            Buscar
            <input
              type="text"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Nombre o email"
            />
          </label>
          <label>
            Filtrar rol
            <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
              <option value="todos">todos</option>
              <option value="cliente">cliente</option>
              <option value="admin">admin</option>
            </select>
          </label>
        </div>

        {loading && <p className="message neutral">Cargando usuarios...</p>}
        {error && <p className="message error">{error}</p>}
        {success && <p className="message success">{success}</p>}

        {!loading && !error && usuarios.length === 0 && (
          <p className="message neutral">No hay usuarios para mostrar.</p>
        )}

        {!loading && usuarios.length > 0 && usuariosFiltrados.length === 0 && (
          <p className="message neutral">No hay usuarios que coincidan con el filtro.</p>
        )}

        {!loading && usuariosFiltrados.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Creado</th>
                  <th>Cambiar rol</th>
                  <th>Editar</th>
                  <th>Eliminar</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>{usuario.id}</td>
                    <td>{usuario.nombre}</td>
                    <td>{usuario.email}</td>
                    <td>
                      <span className={`role-pill role-pill--${usuario.role}`}>{usuario.role}</span>
                    </td>
                    <td>{usuario.created_at ? new Date(usuario.created_at).toLocaleString() : 'No disponible'}</td>
                    <td>
                      <select
                        value={usuario.role}
                        onChange={(event) => actualizarRol(usuario.id, event.target.value)}
                        disabled={savingId === usuario.id}
                      >
                        <option value="cliente">cliente</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      <button type="button" className="secondary-button" onClick={() => prepararEdicion(usuario)}>
                        Editar
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => eliminarUsuario(usuario.id)}
                        disabled={deletingId === usuario.id || usuario.id === 1}
                        title={usuario.id === 1 ? 'No se recomienda eliminar el usuario principal' : 'Eliminar usuario'}
                      >
                        {deletingId === usuario.id ? 'Eliminando...' : 'Eliminar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="message success">
          <p>Panel disponible solo para administradores.</p>
        </div>
      </section>
    </main>
  )
}

export default AdminUsersPage