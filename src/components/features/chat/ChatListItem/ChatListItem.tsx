import React from 'react'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'

export interface Conversation {
  id: string
  name: string
  avatar?: string
  lastMessage?: string
  lastMessageTime?: Date
  unreadCount?: number
  type: 'C2C' | 'GROUP'
  isOnline?: boolean
}

export interface ChatListItemProps {
  conversation: Conversation
  isActive?: boolean
  onClick?: () => void
  className?: string
}

function formatLastMessageTime(date?: Date): string {
  if (!date) return ''

  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    return new Intl.DateTimeFormat('default', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date)
  } else if (days === 1) {
    return 'Yesterday'
  } else if (days < 7) {
    return new Intl.DateTimeFormat('default', { weekday: 'short' }).format(date)
  } else {
    return new Intl.DateTimeFormat('default', {
      month: 'short',
      day: 'numeric',
    }).format(date)
  }
}

export const ChatListItem: React.FC<ChatListItemProps> = ({
  conversation,
  isActive = false,
  onClick,
  className,
}) => {
  const { name, avatar, lastMessage, lastMessageTime, unreadCount, isOnline } = conversation

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 p-3',
        'rounded-xl',
        'transition-all duration-200 ease-default',
        'text-left',
        'group',
        isActive
          ? 'bg-background-active'
          : 'hover:bg-background-hover',
        className
      )}
    >
      <Avatar
        src={avatar}
        alt={name}
        fallback={name}
        size="md"
        status={isOnline ? 'online' : 'offline'}
        className="flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'font-medium truncate',
              'text-sm',
              isActive ? 'text-text-primary' : 'text-text-primary group-hover:text-text-primary'
            )}
          >
            {name}
          </span>
          {lastMessageTime && (
            <span className="text-2xs text-text-muted font-mono flex-shrink-0">
              {formatLastMessageTime(lastMessageTime)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          {lastMessage && (
            <p className="text-xs text-text-tertiary truncate">
              {lastMessage}
            </p>
          )}
          {unreadCount && unreadCount > 0 && (
            <Badge count={unreadCount} variant="accent" className="flex-shrink-0" />
          )}
        </div>
      </div>
    </button>
  )
}

ChatListItem.displayName = 'ChatListItem'
