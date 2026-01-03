import React from 'react'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/ui/Avatar'

export interface Message {
  id: string
  content: string
  senderId: string
  sentAt: Date
  status: 'sending' | 'sent' | 'delivered' | 'read'
}

export interface MessageBubbleProps {
  message: Message
  isSelf: boolean
  showAvatar?: boolean
  senderAvatar?: string
  senderName?: string
  className?: string
}

const statusIcons = {
  sending: (
    <svg className="w-3 h-3 animate-pulse" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  sent: (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  delivered: (
    <svg className="w-3.5 h-3" viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
      <polyline points="28 6 17 17 14 14" />
    </svg>
  ),
  read: (
    <svg className="w-3.5 h-3 text-accent-light" viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
      <polyline points="28 6 17 17 14 14" />
    </svg>
  ),
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('default', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isSelf,
  showAvatar = true,
  senderAvatar,
  senderName,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex gap-2 max-w-message',
        isSelf ? 'ml-auto flex-row-reverse' : 'mr-auto',
        'animate-slide-up',
        className
      )}
    >
      {showAvatar && !isSelf && (
        <Avatar
          src={senderAvatar}
          alt={senderName}
          fallback={senderName}
          size="sm"
          className="flex-shrink-0 mt-1"
        />
      )}
      <div className={cn('flex flex-col gap-1', isSelf ? 'items-end' : 'items-start')}>
        {!isSelf && senderName && (
          <span className="text-2xs text-text-tertiary px-1">
            {senderName}
          </span>
        )}
        <div
          className={cn(
            'relative px-4 py-2.5 rounded-2xl',
            'text-sm leading-relaxed',
            'transition-all duration-200',
            isSelf
              ? [
                  'bg-message-sent text-text-sent',
                  'rounded-br-md',
                  'shadow-glow hover:shadow-glow-lg',
                ]
              : [
                  'bg-message-received text-text-primary',
                  'rounded-bl-md',
                  'hover:bg-message-received-hover',
                ]
          )}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <div
          className={cn(
            'flex items-center gap-1.5 px-1',
            'text-2xs text-text-muted font-mono'
          )}
        >
          <span>{formatTime(message.sentAt)}</span>
          {isSelf && (
            <span className="text-text-tertiary">{statusIcons[message.status]}</span>
          )}
        </div>
      </div>
    </div>
  )
}

MessageBubble.displayName = 'MessageBubble'
