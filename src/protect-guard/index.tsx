import { Navigate } from 'react-router-dom'
import { useSession } from '@/store'

const ProtectGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useSession()

  if (!isAuthenticated) {
    return <Navigate to="/authentication/login" replace />
  }

  return children
}

export default ProtectGuard
