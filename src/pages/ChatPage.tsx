import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthStore, useChatStore } from '@/stores'
import { ChatList } from '@/components/features/chat/ChatList'
import { ChatWindow } from '@/components/features/chat/ChatWindow'
import { MessageSquare } from 'lucide-react'

export default function ChatPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const {
    conversations,
    activeConversationId,
    messages,
    isLoading,
    fetchConversations,
    fetchMessages,
    setActiveConversation,
    sendMessage,
  } = useChatStore()

  // 获取会话列表
  useEffect(() => {
    if (user?.id) {
      fetchConversations(user.id)
    }
  }, [user?.id, fetchConversations])

  // 处理 URL 参数中的会话 ID
  useEffect(() => {
    if (conversationId) {
      setActiveConversation(conversationId)
    }
  }, [conversationId, setActiveConversation])

  // 获取当前会话的消息
  useEffect(() => {
    if (activeConversationId) {
      fetchMessages(activeConversationId)
    }
  }, [activeConversationId, fetchMessages])

  const handleSelectConversation = (id: string) => {
    navigate(`/chat/${id}`)
  }

  const handleSendMessage = async (content: string) => {
    if (!activeConversationId || !user?.id) return
    await sendMessage(activeConversationId, content, user.id)
  }

  const activeConversation = conversations.find(c => c.id === activeConversationId)
  const currentMessages = activeConversationId ? messages[activeConversationId] || [] : []

  return (
    <div className="flex h-full">
      {/* 会话列表 */}
      <div className="w-80 border-r border-border-primary flex flex-col bg-bg-secondary">
        <div className="p-4 border-b border-border-primary">
          <h2 className="text-lg font-semibold text-text-primary">消息</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoading && conversations.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-text-secondary">加载中...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <MessageSquare className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-text-secondary">暂无消息</p>
              <p className="text-text-muted text-sm mt-1">
                添加好友后开始聊天吧
              </p>
            </div>
          ) : (
            <ChatList
              conversations={conversations.map(conv => ({
                id: conv.id,
                name: conv.name || '未命名会话',
                avatar: conv.avatar_url,
                lastMessage: conv.last_message,
                timestamp: conv.last_message_time ? new Date(conv.last_message_time).toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                }) : '',
                unreadCount: conv.unread_count || 0,
                isOnline: conv.is_online,
              }))}
              activeId={activeConversationId || undefined}
              onSelect={handleSelectConversation}
            />
          )}
        </div>
      </div>

      {/* 聊天窗口 */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {activeConversation ? (
          <ChatWindow
            conversation={{
              id: activeConversation.id,
              name: activeConversation.name || '未命名会话',
              avatar: activeConversation.avatar_url,
              isOnline: activeConversation.is_online,
            }}
            messages={currentMessages.map(msg => ({
              id: msg.id,
              content: msg.content,
              timestamp: new Date(msg.sent_at).toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              isOwn: msg.sender_id === user?.id,
              status: msg.status,
              senderName: msg.sender_id === user?.id ? user?.nickname : activeConversation.name,
              senderAvatar: msg.sender_id === user?.id ? user?.avatar_url : activeConversation.avatar_url,
            }))}
            currentUserId={user?.id || ''}
            onSendMessage={handleSendMessage}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full bg-bg-primary">
            <div className="w-24 h-24 rounded-full bg-bg-secondary flex items-center justify-center mb-6">
              <MessageSquare className="w-12 h-12 text-text-muted" />
            </div>
            <h3 className="text-xl font-medium text-text-primary mb-2">
              选择一个会话开始聊天
            </h3>
            <p className="text-text-secondary">
              或者从联系人列表中选择好友发起新对话
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
