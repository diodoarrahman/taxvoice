import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user } = useAuth()

  if (user === undefined) return <div className="page-loader" aria-label="Memuat halaman…" />
  if (user === null) return <Navigate to="/login" replace />
  return children
}