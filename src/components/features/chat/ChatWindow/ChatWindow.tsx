import React, { useRef, useEffect } from 'react'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/ui/Avatar'
import { IconButton } from '@/components/ui/IconButton'
import { Loading } from '@/components/ui/Loading'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'
import { MessageInput } from '../MessageInput'

export interface ChatMessage {
  id: string
  content: string
  timestamp: string
  isOwn: boolean
  status?: 'sending' | 'sent' | 'delivered' | 'read'
  senderName?: string
  senderAvatar?: string
}

export interface ChatConversation {
  id: string
  name: string
  avatar?: string
  isOnline?: boolean
}

export interface ChatWindowProps {
  conversation: ChatConversation | null
  messages: ChatMessage[]
  currentUserId: string
  onSendMessage: (content: string) => void
  isLoading?: boolean
  className?: string
}

// 图标
const MoreIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
)

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
)

const VideoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
  </svg>
)

// 消息状态图标
const MessageStatus: React.FC<{ status?: ChatMessage['status'] }> = ({ status }) => {
  if (!status || status === 'sending') {
    return <span className="text-text-muted">●</span>
  }
  if (status === 'sent') {
    return <span className="text-text-muted">✓</span>
  }
  if (status === 'delivered') {
    return <span className="text-text-secondary">✓✓</span>
  }
  if (status === 'read') {
    return <span className="text-accent">✓✓</span>
  }
  return null
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversation,
  messages,
  currentUserId: _currentUserId,
  onSendMessage,
  isLoading = false,
  className,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  if (!conversation) {
    return (
      <div
        className={cn(
          'flex-1 flex flex-col items-center justify-center',
          'bg-bg-primary',
          className
        )}
      >
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-bg-secondary flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">选择一个会话</h3>
          <p className="text-sm text-text-secondary">从列表中选择一个会话开始聊天</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col h-full bg-bg-primary', className)}>
      {/* 头部 */}
      <div
        className={cn(
          'flex-shrink-0 flex items-center justify-between',
          'px-6 py-4',
          'border-b border-border-primary',
          'bg-bg-secondary/50 backdrop-blur-xl'
        )}
      >
        <div className="flex items-center gap-3">
          <Avatar
            src={conversation.avatar}
            name={conversation.name}
            size="md"
            status={conversation.isOnline ? 'online' : 'offline'}
          />
          <div>
            <h3 className="font-semibold text-text-primary">{conversation.name}</h3>
            <p className="text-xs text-text-secondary">
              {conversation.isOnline ? '在线' : '离线'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <IconButton variant="ghost" aria-label="语音通话">
            <PhoneIcon />
          </IconButton>
          <IconButton variant="ghost" aria-label="视频通话">
            <VideoIcon />
          </IconButton>
          <IconButton variant="ghost" aria-label="更多选项">
            <MoreIcon />
          </IconButton>
        </div>
      </div>

      {/* 消息列表 - 使用 flex-1 和 min-h-0 确保滚动正常 */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loading size="lg" variant="dots" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-sm text-text-secondary">
              暂无消息，发送第一条消息开始对话吧！
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.isOwn ? 'flex-row-reverse' : 'flex-row'
                )}
              >
                {/* 头像 - 只显示对方的 */}
                {!message.isOwn && (
                  <Avatar
                    src={message.senderAvatar}
                    name={message.senderName || '用户'}
                    size="sm"
                    className="flex-shrink-0 mt-1"
                  />
                )}

                <div className={cn(
                  'flex flex-col max-w-[70%]',
                  message.isOwn ? 'items-end' : 'items-start'
                )}>
                  {/* 发送者名称 - 只显示对方的 */}
                  {!message.isOwn && message.senderName && (
                    <span className="text-xs text-text-secondary mb-1 px-1">
                      {message.senderName}
                    </span>
                  )}

                  {/* 消息气泡 */}
                  <div
                    className={cn(
                      'min-w-[80px] px-4 py-3 rounded-2xl',
                      message.isOwn
                        ? 'bg-accent text-white rounded-br-sm'
                        : 'bg-bg-secondary text-text-primary rounded-bl-sm'
                    )}
                  >
                    <MarkdownRenderer
                      content={message.content}
                      isOwn={message.isOwn}
                    />
                    <div className={cn(
                      'flex items-center gap-1 mt-1 flex-shrink-0',
                      message.isOwn ? 'justify-end' : 'justify-start'
                    )}>
                      <span className={cn(
                        'text-xs whitespace-nowrap',
                        message.isOwn ? 'text-white/70' : 'text-text-muted'
                      )}>
                        {message.timestamp}
                      </span>
                      {message.isOwn && <MessageStatus status={message.status} />}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* 输入框 - 固定在底部 */}
      <div className="flex-shrink-0">
        <MessageInput onSend={onSendMessage} />
      </div>
    </div>
  )
}

ChatWindow.displayName = 'ChatWindow'
