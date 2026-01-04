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

    const setupSubscription = async () => {
      // 获取当前 session 的 access token
      const { data: { session } } = await supabase.auth.getSession()

      console.log('[Realtime] 初始化实时订阅, userId:', user.id)
      console.log('[Realtime] Session 存在:', !!session)
      console.log('[Realtime] Access Token 存在:', !!session?.access_token)

      // 如果有 session，设置 realtime 的 access token
      if (session?.access_token) {
        supabase.realtime.setAuth(session.access_token)
      }

      // 创建实时订阅频道 - 先只订阅 messages 表测试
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
            console.log('[Realtime] 收到新消息事件:', payload)
            const message = payload.new as any
            // 只处理发给当前用户的消息（不是自己发的）
            if (message.sender_id !== user.id) {
              console.log('[Realtime] 添加消息到列表:', message)
              addMessage({
                id: message.id,
                content: message.content,
                sender_id: message.sender_id,
                conversation_id: message.conversation_id,
                sent_at: message.sent_at,
                status: 'delivered',
              })
              // 刷新会话列表以更新最后一条消息
              fetchConversations(user.id)
            } else {
              console.log('[Realtime] 忽略自己发送的消息')
            }
          }
        )
        .subscribe((status, err) => {
          console.log('[Realtime] 订阅状态:', status)
          if (err) {
            console.error('[Realtime] 订阅错误:', err)
          }
        })

      channelRef.current = channel
    }

    setupSubscription()

    // 清理函数
    return () => {
      console.log('[Realtime] 清理订阅')
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [user?.id, addMessage, fetchConversations, fetchFriendRequests, fetchFriends])

  return null
}
