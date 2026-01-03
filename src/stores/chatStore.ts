import { create } from 'zustand'
import type { Conversation, Message } from '@/types'
import { supabase } from '@/lib/supabase'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  messages: Record<string, Message[]>
  isLoading: boolean

  // Actions
  setActiveConversation: (id: string | null) => void
  fetchConversations: (userId: string) => Promise<void>
  fetchMessages: (conversationId: string) => Promise<void>
  sendMessage: (conversationId: string, content: string, senderId: string) => Promise<void>
  addMessage: (message: Message) => void
  updateMessageStatus: (messageId: string, status: Message['status']) => void
  createConversation: (userId: string, friendId: string) => Promise<Conversation | null>
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: {},
  isLoading: false,

  setActiveConversation: (id) => set({ activeConversationId: id }),

  fetchConversations: async (userId: string) => {
    set({ isLoading: true })
    try {
      // 获取用户参与的所有会话
      const { data: memberData } = await supabase
        .from('members')
        .select('conversation_id')
        .eq('user_id', userId)

      if (!memberData || memberData.length === 0) {
        set({ conversations: [], isLoading: false })
        return
      }

      const conversationIds = memberData.map(m => m.conversation_id)

      // 获取会话详情
      const { data: conversationsData } = await supabase
        .from('conversations')
        .select('*')
        .in('id', conversationIds)
        .order('created_at', { ascending: false })

      if (conversationsData) {
        // 为每个会话获取最后一条消息和未读数
        const conversationsWithMeta = await Promise.all(
          conversationsData.map(async (conv) => {
            // 获取最后一条消息
            const { data: lastMsg } = await supabase
              .from('messages')
              .select('content, created_at')
              .eq('conversation_id', conv.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .single()

            // 对于 C2C 会话，获取对方用户信息
            let name = conv.name
            let avatar_url = conv.avatar_url
            let is_online = false

            if (conv.type === 'C2C') {
              const { data: otherMember } = await supabase
                .from('members')
                .select('user_id')
                .eq('conversation_id', conv.id)
                .neq('user_id', userId)
                .single()

              if (otherMember) {
                const { data: otherUser } = await supabase
                  .from('users')
                  .select('nickname, avatar_url, status')
                  .eq('id', otherMember.user_id)
                  .single()

                if (otherUser) {
                  name = otherUser.nickname
                  avatar_url = otherUser.avatar_url
                  is_online = otherUser.status === 'online'
                }
              }
            }

            return {
              ...conv,
              name,
              avatar_url,
              is_online,
              last_message: lastMsg?.content,
              last_message_time: lastMsg?.created_at,
              unread_count: 0, // TODO: 实现未读计数
            }
          })
        )

        set({ conversations: conversationsWithMeta })
      }
    } catch (error) {
      console.error('获取会话列表失败:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  fetchMessages: async (conversationId: string) => {
    set({ isLoading: true })
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(100)

      if (data) {
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: data.map(msg => ({
              ...msg,
              sent_at: msg.created_at,
              sender_id: msg.user_id,
            })),
          },
        }))
      }
    } catch (error) {
      console.error('获取消息失败:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  sendMessage: async (conversationId: string, content: string, senderId: string) => {
    const tempId = `temp-${Date.now()}`
    const tempMessage: Message = {
      id: tempId,
      content,
      sender_id: senderId,
      conversation_id: conversationId,
      sent_at: new Date().toISOString(),
      status: 'sending',
    }

    // 乐观更新
    get().addMessage(tempMessage)

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          content,
          user_id: senderId,
          conversation_id: conversationId,
        })
        .select()
        .single()

      if (error) throw error

      // 更新消息状态
      set((state) => ({
        messages: {
          ...state.messages,
          [conversationId]: state.messages[conversationId]?.map(msg =>
            msg.id === tempId
              ? { ...data, sent_at: data.created_at, sender_id: data.user_id, status: 'sent' as const }
              : msg
          ) || [],
        },
      }))
    } catch (error) {
      console.error('发送消息失败:', error)
      // 标记消息发送失败
      set((state) => ({
        messages: {
          ...state.messages,
          [conversationId]: state.messages[conversationId]?.filter(msg => msg.id !== tempId) || [],
        },
      }))
    }
  },

  addMessage: (message: Message) => {
    set((state) => {
      const convMessages = state.messages[message.conversation_id] || []
      return {
        messages: {
          ...state.messages,
          [message.conversation_id]: [...convMessages, message],
        },
      }
    })
  },

  updateMessageStatus: (messageId: string, status: Message['status']) => {
    set((state) => {
      const newMessages: Record<string, Message[]> = {}
      for (const [convId, msgs] of Object.entries(state.messages)) {
        newMessages[convId] = msgs.map(msg =>
          msg.id === messageId ? { ...msg, status } : msg
        )
      }
      return { messages: newMessages }
    })
  },

  createConversation: async (userId: string, friendId: string) => {
    try {
      // 先检查是否已存在会话
      const { data: existingMembers } = await supabase
        .from('members')
        .select('conversation_id')
        .eq('user_id', userId)

      if (existingMembers) {
        for (const member of existingMembers) {
          const { data: otherMember } = await supabase
            .from('members')
            .select('conversation_id')
            .eq('conversation_id', member.conversation_id)
            .eq('user_id', friendId)
            .single()

          if (otherMember) {
            // 已存在会话
            const { data: conv } = await supabase
              .from('conversations')
              .select('*')
              .eq('id', member.conversation_id)
              .eq('type', 'C2C')
              .single()

            if (conv) return conv
          }
        }
      }

      // 创建新会话
      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({
          type: 'C2C',
          creator_id: userId,
        })
        .select()
        .single()

      if (error) throw error

      // 添加成员
      await supabase.from('members').insert([
        { conversation_id: newConv.id, user_id: userId, role: 'admin' },
        { conversation_id: newConv.id, user_id: friendId, role: 'member' },
      ])

      return newConv
    } catch (error) {
      console.error('创建会话失败:', error)
      return null
    }
  },
}))
