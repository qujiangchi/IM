import React from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { Sidebar, type NavItem } from '../Sidebar'
import { useAuthStore } from '@/stores'
import { useRealtimeSubscription } from '@/hooks'

export interface MainLayoutProps {
  className?: string
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  className,
}) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  // 启用实时消息订阅
  useRealtimeSubscription()

  // 根据当前路径确定活跃的导航项
  const getActiveNav = (): NavItem => {
    if (location.pathname.startsWith('/chat')) return 'chat'
    if (location.pathname.startsWith('/contacts')) return 'contacts'
    if (location.pathname.startsWith('/profile')) return 'settings'
    return 'chat'
  }

  const handleNavChange = (nav: NavItem) => {
    switch (nav) {
      case 'chat':
        navigate('/chat')
        break
      case 'contacts':
        navigate('/contacts')
        break
      case 'settings':
        navigate('/profile')
        break
    }
  }

  return (
    <div
      className={cn(
        'flex h-screen w-full overflow-hidden',
        'bg-bg-primary',
        'relative',
        className
      )}
    >
      {/* 背景装饰效果 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* 主内容区域 */}
      <div className="relative flex w-full h-full">
        {/* 侧边栏 */}
        <Sidebar
          activeNav={getActiveNav()}
          onNavChange={handleNavChange}
          onAvatarClick={() => navigate('/profile')}
          user={user ? {
            name: user.nickname || '用户',
            avatar: user.avatar_url,
            status: user.status,
          } : undefined}
        />

        {/* 页面内容 (由 React Router 控制) */}
        <main className="flex-1 flex flex-col min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

MainLayout.displayName = 'MainLayout'
