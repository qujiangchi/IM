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
        .from('conversation_members')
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
            const { data: lastMsgArr, error: msgError } = await supabase
              .from('messages')
              .select('content, sent_at')
              .eq('conversation_id', conv.id)
              .order('sent_at', { ascending: false })
              .limit(1)

            if (msgError) {
              console.error('[fetchConversations] 获取最后消息失败:', msgError)
            }
            const lastMsg = lastMsgArr?.[0]

            // 对于 C2C 会话，获取对方用户信息
            let name = conv.name
            let avatar_url = conv.avatar_url
            let is_online = false

            if (conv.type === 'C2C') {
              const { data: otherMember } = await supabase
                .from('conversation_members')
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
              last_message_time: lastMsg?.sent_at,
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
        .order('sent_at', { ascending: true })
        .limit(100)

      if (data) {
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: data.map(msg => ({
              ...msg,
              sent_at: msg.sent_at,
              sender_id: msg.sender_id,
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
    const now = new Date().toISOString()
    const tempMessage: Message = {
      id: tempId,
      content,
      sender_id: senderId,
      conversation_id: conversationId,
      sent_at: now,
      status: 'sending',
    }

    // 乐观更新消息
    get().addMessage(tempMessage)

    // 乐观更新会话列表中的最后一条消息
    set((state) => ({
      conversations: state.conversations.map(conv =>
        conv.id === conversationId
          ? { ...conv, last_message: content, last_message_time: now }
          : conv
      ),
    }))

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          content,
          sender_id: senderId,
          conversation_id: conversationId,
        })
        .select()
        .single()

      if (error) throw error

      // 更新消息状态为已发送
      set((state) => ({
        messages: {
          ...state.messages,
          [conversationId]: state.messages[conversationId]?.map(msg =>
            msg.id === tempId
              ? { ...data, sent_at: data.sent_at, sender_id: data.sender_id, status: 'sent' as const }
              : msg
          ) || [],
        },
      }))
    } catch (error) {
      console.error('发送消息失败:', error)
      // 移除发送失败的消息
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
      // 防止重复消息
      if (convMessages.some(m => m.id === message.id)) {
        return state
      }
      return {
        messages: {
          ...state.messages,
          [message.conversation_id]: [...convMessages, message],
        },
        // 同时更新会话列表中的最后一条消息
        conversations: state.conversations.map(conv =>
          conv.id === message.conversation_id
            ? { ...conv, last_message: message.content, last_message_time: message.sent_at }
            : conv
        ),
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
    console.log('[createConversation] 开始创建会话', { userId, friendId })

    try {
      // 先检查是否已存在会话
      console.log('[createConversation] 查询用户已有的会话成员关系...')
      const { data: existingMembers, error: membersError } = await supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', userId)

      if (membersError) {
        console.error('[createConversation] 查询成员关系失败:', membersError)
        throw membersError
      }

      console.log('[createConversation] 用户已有会话数:', existingMembers?.length || 0)

      if (existingMembers && existingMembers.length > 0) {
        for (const member of existingMembers) {
          console.log('[createConversation] 检查会话是否包含好友:', member.conversation_id)

          const { data: otherMember, error: otherError } = await supabase
            .from('conversation_members')
            .select('conversation_id')
            .eq('conversation_id', member.conversation_id)
            .eq('user_id', friendId)
            .single()

          // PGRST116 表示没有找到记录，这是正常的
          if (otherError && otherError.code !== 'PGRST116') {
            console.error('[createConversation] 查询好友成员关系失败:', otherError)
          }

          if (otherMember) {
            console.log('[createConversation] 找到已存在的会话:', member.conversation_id)

            const { data: conv, error: convError } = await supabase
              .from('conversations')
              .select('*')
              .eq('id', member.conversation_id)
              .eq('type', 'C2C')
              .single()

            if (convError) {
              console.error('[createConversation] 获取会话详情失败:', convError)
            }

            if (conv) {
              console.log('[createConversation] 返回已存在的会话:', conv)
              return conv
            }
          }
        }
      }

      // 创建新会话
      console.log('[createConversation] 未找到已存在会话，创建新会话...')
      const { data: newConv, error: createError } = await supabase
        .from('conversations')
        .insert({
          type: 'C2C',
          creator_id: userId,
        })
        .select()
        .single()

      if (createError) {
        console.error('[createConversation] 创建会话失败:', createError)
        throw createError
      }

      console.log('[createConversation] 新会话创建成功:', newConv)

      // 添加成员
      console.log('[createConversation] 添加会话成员...')
      const { error: insertMembersError } = await supabase.from('conversation_members').insert([
        { conversation_id: newConv.id, user_id: userId, role: 'admin' },
        { conversation_id: newConv.id, user_id: friendId, role: 'member' },
      ])

      if (insertMembersError) {
        console.error('[createConversation] 添加成员失败:', insertMembersError)
        throw insertMembersError
      }

      console.log('[createConversation] 会话创建完成，返回:', newConv)
      return newConv
    } catch (error: any) {
      console.error('[createConversation] 创建会话失败:', {
        message: error?.message,
        code: error?.code,
        details: error?.details,
        hint: error?.hint,
        error,
      })
      return null
    }
  },
}))
