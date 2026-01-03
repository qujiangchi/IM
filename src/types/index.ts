// TypeScript 类型定义

// 用户类型
export interface User {
  id: string
  email: string
  nickname: string
  avatar_url?: string
  status: 'online' | 'offline'
  created_at: string
  updated_at?: string
}

// 会话类型
export interface Conversation {
  id: string
  name?: string
  type: 'C2C' | 'GROUP'
  avatar_url?: string
  creator_id?: string
  created_at: string
  updated_at?: string
  // 扩展字段（从关联查询获取）
  last_message?: string
  last_message_time?: string
  unread_count?: number
  is_online?: boolean
}

// 消息类型
export interface Message {
  id: string
  content: string
  sender_id: string
  conversation_id: string
  sent_at: string
  status: 'sending' | 'sent' | 'delivered' | 'read'
  // 扩展字段
  sender?: User
}

// 会话成员类型
export interface Member {
  user_id: string
  conversation_id: string
  role: 'admin' | 'member'
  joined_at: string
  // 扩展字段
  user?: User
}

// 好友关系类型
export interface Friend {
  id: string
  user_id: string
  friend_id: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
  // 扩展字段
  friend?: User
}

// 好友请求类型
export interface FriendRequest {
  id: string
  from_user_id: string
  to_user_id: string
  status: 'pending' | 'accepted' | 'rejected'
  message?: string
  created_at: string
  // 扩展字段
  from_user?: User
}

// 认证状态
export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

// API 响应类型
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

// 分页类型
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
