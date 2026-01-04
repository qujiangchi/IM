import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore, useContactsStore, useChatStore } from '@/stores'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import {
  Search,
  UserPlus,
  Users,
  UserCheck,
  X,
  Check,
  MessageSquare
} from 'lucide-react'

type TabType = 'friends' | 'requests' | 'search'

export default function ContactsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const {
    friends,
    friendRequests,
    searchResults,
    isLoading,
    fetchFriends,
    fetchFriendRequests,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    clearSearchResults,
  } = useContactsStore()
  const { createConversation } = useChatStore()

  const [activeTab, setActiveTab] = useState<TabType>('friends')
  const [searchQuery, setSearchQuery] = useState('')
  const [requestMessage, setRequestMessage] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // 获取好友列表和好友请求
  useEffect(() => {
    if (user?.id) {
      fetchFriends(user.id)
      fetchFriendRequests(user.id)
    }
  }, [user?.id, fetchFriends, fetchFriendRequests])

  // 搜索用户
  useEffect(() => {
    if (activeTab === 'search' && searchQuery.trim() && user?.id) {
      const timer = setTimeout(() => {
        searchUsers(searchQuery, user.id)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [searchQuery, activeTab, user?.id, searchUsers])

  const handleSearch = () => {
    if (searchQuery.trim() && user?.id) {
      searchUsers(searchQuery, user.id)
    }
  }

  const handleSendRequest = async (toUserId: string) => {
    if (!user?.id) return
    setError('')
    setSuccess('')
    try {
      await sendFriendRequest(user.id, toUserId, requestMessage)
      setSuccess('好友请求已发送')
      setSelectedUserId(null)
      setRequestMessage('')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleAcceptRequest = async (requestId: string) => {
    setError('')
    try {
      await acceptFriendRequest(requestId)
      if (user?.id) {
        fetchFriends(user.id)
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleRejectRequest = async (requestId: string) => {
    setError('')
    try {
      await rejectFriendRequest(requestId)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleStartChat = async (friendId: string) => {
    console.log('[handleStartChat] 开始创建聊天', { userId: user?.id, friendId })
    if (!user?.id) {
      console.error('[handleStartChat] 用户未登录')
      return
    }
    try {
      const conversation = await createConversation(user.id, friendId)
      console.log('[handleStartChat] createConversation 返回:', conversation)
      if (conversation) {
        navigate(`/chat/${conversation.id}`)
      } else {
        console.error('[handleStartChat] 创建会话返回 null')
        setError('创建会话失败，请重试')
      }
    } catch (err: any) {
      console.error('[handleStartChat] 异常:', err)
      setError(err.message || '创建会话失败')
    }
  }

  const tabs = [
    { id: 'friends' as TabType, label: '好友', icon: Users, count: friends.length },
    { id: 'requests' as TabType, label: '请求', icon: UserCheck, count: friendRequests.length },
    { id: 'search' as TabType, label: '添加', icon: UserPlus },
  ]

  return (
    <div className="flex h-full">
      {/* 左侧面板 */}
      <div className="w-80 border-r border-border-primary flex flex-col bg-bg-secondary">
        {/* 标题 */}
        <div className="p-4 border-b border-border-primary">
          <h2 className="text-lg font-semibold text-text-primary">联系人</h2>
        </div>

        {/* 标签栏 */}
        <div className="flex border-b border-border-primary">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                if (tab.id !== 'search') {
                  clearSearchResults()
                  setSearchQuery('')
                }
              }}
              className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium transition-colors
                ${activeTab === tab.id
                  ? 'text-accent border-b-2 border-accent'
                  : 'text-text-secondary hover:text-text-primary'
                }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <Badge variant="primary" size="sm">{tab.count}</Badge>
              )}
            </button>
          ))}
        </div>

        {/* 搜索栏 (仅在搜索标签显示) */}
        {activeTab === 'search' && (
          <div className="p-4 border-b border-border-primary">
            <div className="flex gap-2">
              <Input
                placeholder="搜索邮箱或昵称"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button variant="primary" size="sm" onClick={handleSearch}>
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* 错误/成功提示 */}
        {error && (
          <div className="p-4 bg-status-error/10 border-b border-status-error/20">
            <p className="text-sm text-status-error">{error}</p>
          </div>
        )}
        {success && (
          <div className="p-4 bg-status-online/10 border-b border-status-online/20">
            <p className="text-sm text-status-online">{success}</p>
          </div>
        )}

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto">
          {/* 好友列表 */}
          {activeTab === 'friends' && (
            <div className="divide-y divide-border-primary">
              {friends.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <Users className="w-12 h-12 text-text-muted mb-4" />
                  <p className="text-text-secondary">暂无好友</p>
                  <p className="text-text-muted text-sm mt-1">点击"添加"搜索并添加好友</p>
                </div>
              ) : (
                friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="flex items-center gap-3 p-4 hover:bg-bg-hover cursor-pointer transition-colors"
                    onClick={() => handleStartChat(friend.id)}
                  >
                    <Avatar
                      src={friend.avatar_url}
                      name={friend.nickname}
                      size="md"
                      status={friend.status === 'online' ? 'online' : 'offline'}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text-primary truncate">
                        {friend.nickname}
                      </p>
                      <p className="text-sm text-text-secondary truncate">
                        {friend.email}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStartChat(friend.id)
                      }}
                    >
                      <MessageSquare className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 好友请求列表 */}
          {activeTab === 'requests' && (
            <div className="divide-y divide-border-primary">
              {friendRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <UserCheck className="w-12 h-12 text-text-muted mb-4" />
                  <p className="text-text-secondary">暂无好友请求</p>
                </div>
              ) : (
                friendRequests.map((request) => (
                  <div key={request.id} className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={request.from_user?.avatar_url}
                        name={request.from_user?.nickname || '用户'}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text-primary truncate">
                          {request.from_user?.nickname}
                        </p>
                        <p className="text-sm text-text-secondary truncate">
                          {request.from_user?.email}
                        </p>
                      </div>
                    </div>
                    {request.message && (
                      <p className="text-sm text-text-secondary mt-2 pl-12">
                        "{request.message}"
                      </p>
                    )}
                    <div className="flex gap-2 mt-3 pl-12">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleAcceptRequest(request.id)}
                        disabled={isLoading}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        接受
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleRejectRequest(request.id)}
                        disabled={isLoading}
                      >
                        <X className="w-4 h-4 mr-1" />
                        拒绝
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 搜索结果 */}
          {activeTab === 'search' && (
            <div className="divide-y divide-border-primary">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-text-secondary">搜索中...</p>
                </div>
              ) : searchResults.length === 0 && searchQuery ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <Search className="w-12 h-12 text-text-muted mb-4" />
                  <p className="text-text-secondary">未找到用户</p>
                  <p className="text-text-muted text-sm mt-1">请尝试其他搜索条件</p>
                </div>
              ) : (
                searchResults.map((result) => (
                  <div key={result.id} className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={result.avatar_url}
                        name={result.nickname}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text-primary truncate">
                          {result.nickname}
                        </p>
                        <p className="text-sm text-text-secondary truncate">
                          {result.email}
                        </p>
                      </div>
                      {selectedUserId === result.id ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedUserId(null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setSelectedUserId(result.id)}
                        >
                          <UserPlus className="w-4 h-4 mr-1" />
                          添加
                        </Button>
                      )}
                    </div>
                    {selectedUserId === result.id && (
                      <div className="mt-3 pl-12 space-y-2">
                        <Input
                          placeholder="添加验证消息（可选）"
                          value={requestMessage}
                          onChange={(e) => setRequestMessage(e.target.value)}
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleSendRequest(result.id)}
                          disabled={isLoading}
                        >
                          发送请求
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* 右侧空白区域 */}
      <div className="flex-1 flex flex-col items-center justify-center bg-bg-primary">
        <div className="w-24 h-24 rounded-full bg-bg-secondary flex items-center justify-center mb-6">
          <Users className="w-12 h-12 text-text-muted" />
        </div>
        <h3 className="text-xl font-medium text-text-primary mb-2">
          联系人管理
        </h3>
        <p className="text-text-secondary text-center max-w-sm">
          在左侧面板中查看好友列表、处理好友请求或搜索添加新好友
        </p>
      </div>
    </div>
  )
}
