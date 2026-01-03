import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores'
import { Loading } from '@/components/ui/Loading'
import { useEffect } from 'react'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isInitialized, user, initialize } = useAuthStore()
  const location = useLocation()

  useEffect(() => {
    if (!isInitialized) {
      initialize()
    }
  }, [isInitialized, initialize])

  // 等待初始化完成
  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="text-center">
          <Loading size="lg" />
          <p className="mt-4 text-text-secondary">加载中...</p>
        </div>
      </div>
    )
  }

  // 未登录，跳转到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 已登录但未设置昵称（新用户），跳转到设置页
  if (user && !user.nickname && location.pathname !== '/setup-profile') {
    return <Navigate to="/setup-profile" replace />
  }

  return <>{children}</>
}
