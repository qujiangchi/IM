import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useChatStore, useContactsStore, useAuthStore } from '@/stores'
import type { RealtimeChannel } from '@supabase/supabase-js'

export function useRealtimeSubscription() {
  const channelRef = useRef<RealtimeChannel | null>(null)
  const { user } = useAuthStore()
  const { addMessage, fetchConversations } = useChatStore()
  const { fetchFriendRequests, fetchFriends } = useContactsStore()

  useEffect(() => {
    if (!user?.id) return

    // 创建实时订阅频道
    const channel = supabase
      .channel('realtime-updates')
      // 订阅新消息
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const message = payload.new as any
          // 只处理发给当前用户的消息（不是自己发的）
          if (message.user_id !== user.id) {
            addMessage({
              id: message.id,
              content: message.content,
              sender_id: message.user_id,
              conversation_id: message.conversation_id,
              sent_at: message.created_at,
              status: 'delivered',
            })
            // 刷新会话列表以更新最后一条消息
            fetchConversations(user.id)
          }
        }
      )
      // 订阅好友请求变化
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'friend_requests',
          filter: `to_user_id=eq.${user.id}`,
        },
        () => {
          // 收到新的好友请求
          fetchFriendRequests(user.id)
        }
      )
      // 订阅好友关系变化
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'friends',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          // 好友关系发生变化
          fetchFriends(user.id)
        }
      )
      // 订阅用户状态变化（好友上下线）
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'users',
        },
        () => {
          // 好友状态变化，刷新好友列表和会话列表
          fetchFriends(user.id)
          fetchConversations(user.id)
        }
      )
      .subscribe()

    channelRef.current = channel

    // 清理函数
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [user?.id, addMessage, fetchConversations, fetchFriendRequests, fetchFriends])

  return null
}
