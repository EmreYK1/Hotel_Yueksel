import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Kleiner Guard für private Seiten (optional adminOnly).
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, isAdmin } = useAuth()

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Lädt...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && !isAdmin()) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
