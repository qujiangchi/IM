import React from 'react'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/ui/Avatar'
import { IconButton } from '@/components/ui/IconButton'

export type NavItem = 'chat' | 'contacts' | 'settings'

export interface SidebarProps {
  activeNav: NavItem
  onNavChange: (nav: NavItem) => void
  onAvatarClick?: () => void
  user?: {
    name: string
    avatar?: string
    status?: 'online' | 'offline' | 'away' | 'busy'
  }
  className?: string
}

// Icons
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
)

const ContactsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const LogoIcon = () => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="8" fill="url(#logo-gradient)" />
    <path
      d="M8 12C8 9.79086 9.79086 8 12 8H20C22.2091 8 24 9.79086 24 12V18C24 20.2091 22.2091 22 20 22H14L10 26V22H12C9.79086 22 8 20.2091 8 18V12Z"
      fill="white"
      fillOpacity="0.9"
    />
    <circle cx="12" cy="15" r="1.5" fill="#6366f1" />
    <circle cx="16" cy="15" r="1.5" fill="#6366f1" />
    <circle cx="20" cy="15" r="1.5" fill="#6366f1" />
    <defs>
      <linearGradient id="logo-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6366f1" />
        <stop offset="1" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>
  </svg>
)

const navItems: { id: NavItem; icon: React.ReactNode; label: string }[] = [
  { id: 'chat', icon: <ChatIcon />, label: '消息' },
  { id: 'contacts', icon: <ContactsIcon />, label: '联系人' },
  { id: 'settings', icon: <SettingsIcon />, label: '设置' },
]

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onNavChange,
  onAvatarClick,
  user,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center',
        'w-[72px] h-full py-4',
        'bg-bg-secondary',
        'border-r border-border-primary',
        className
      )}
    >
      {/* Logo */}
      <div className="mb-8">
        <div className="w-10 h-10 animate-float">
          <LogoIcon />
        </div>
      </div>

      {/* 导航 */}
      <nav className="flex-1 flex flex-col items-center gap-2">
        {navItems.map((item) => (
          <IconButton
            key={item.id}
            onClick={() => onNavChange(item.id)}
            active={activeNav === item.id}
            variant={activeNav === item.id ? 'accent' : 'ghost'}
            size="lg"
            aria-label={item.label}
            className={cn(
              activeNav === item.id && 'bg-accent/20'
            )}
          >
            {item.icon}
          </IconButton>
        ))}
      </nav>

      {/* 用户头像 */}
      {user && (
        <div className="mt-auto pt-4">
          <button
            onClick={onAvatarClick}
            className={cn(
              'rounded-full',
              'ring-2 ring-transparent hover:ring-accent/50',
              'transition-all duration-200'
            )}
            aria-label="个人资料"
          >
            <Avatar
              src={user.avatar}
              name={user.name}
              size="md"
              status={user.status}
            />
          </button>
        </div>
      )}
    </div>
  )
}

Sidebar.displayName = 'Sidebar'
