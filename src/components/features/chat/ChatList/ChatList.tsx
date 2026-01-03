import React from 'react'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Loading } from '@/components/ui/Loading'

export interface ChatListConversation {
  id: string
  name: string
  avatar?: string
  lastMessage?: string
  timestamp?: string
  unreadCount?: number
  isOnline?: boolean
}

export interface ChatListProps {
  conversations: ChatListConversation[]
  activeId?: string
  onSelect: (id: string) => void
  isLoading?: boolean
  className?: string
}

// 搜索图标
const SearchIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

export const ChatList: React.FC<ChatListProps> = ({
  conversations,
  activeId,
  onSelect,
  isLoading = false,
  className,
}) => {
  const [searchQuery, setSearchQuery] = React.useState('')

  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div
      className={cn(
        'flex flex-col h-full',
        'bg-bg-secondary',
        'border-r border-border-primary',
        className
      )}
    >
      {/* 搜索栏 */}
      <div className="flex-shrink-0 p-4 border-b border-border-primary">
        <Input
          placeholder="搜索会话..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="sm"
          leftIcon={<SearchIcon />}
        />
      </div>

      {/* 会话列表 */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <Loading size="md" variant="dots" />
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-text-muted">
            <p className="text-sm">
              {searchQuery ? '未找到会话' : '暂无会话'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border-primary">
            {filteredConversations.map((conversation, index) => (
              <div
                key={conversation.id}
                onClick={() => onSelect(conversation.id)}
                className={cn(
                  'flex items-center gap-3 p-4 cursor-pointer transition-colors',
                  'hover:bg-bg-hover',
                  conversation.id === activeId && 'bg-bg-hover'
                )}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <Avatar
                  src={conversation.avatar}
                  name={conversation.name}
                  size="md"
                  status={conversation.isOnline ? 'online' : undefined}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-text-primary truncate">
                      {conversation.name}
                    </span>
                    {conversation.timestamp && (
                      <span className="text-xs text-text-muted flex-shrink-0">
                        {conversation.timestamp}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-text-secondary truncate">
                      {conversation.lastMessage || '暂无消息'}
                    </p>
                    {conversation.unreadCount && conversation.unreadCount > 0 && (
                      <Badge variant="primary" size="sm">
                        {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

ChatList.displayName = 'ChatList'
