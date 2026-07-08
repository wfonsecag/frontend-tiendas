import { Navigate } from 'react-router-dom'

function AdminOnlyRoute({ role, children }) {
  if (role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default AdminOnlyRoute