import { create } from 'zustand'
import type { User, FriendRequest } from '@/types'
import { supabase } from '@/lib/supabase'

interface ContactsState {
  friends: User[]
  friendRequests: FriendRequest[]
  isLoading: boolean
  searchResults: User[]

  // Actions
  fetchFriends: (userId: string) => Promise<void>
  fetchFriendRequests: (userId: string) => Promise<void>
  searchUsers: (query: string, currentUserId: string) => Promise<void>
  sendFriendRequest: (fromUserId: string, toUserId: string, message?: string) => Promise<void>
  acceptFriendRequest: (requestId: string) => Promise<void>
  rejectFriendRequest: (requestId: string) => Promise<void>
  clearSearchResults: () => void
}

export const useContactsStore = create<ContactsState>((set, get) => ({
  friends: [],
  friendRequests: [],
  isLoading: false,
  searchResults: [],

  fetchFriends: async (userId: string) => {
    set({ isLoading: true })
    try {
      // 获取已接受的好友关系
      const { data: friendships } = await supabase
        .from('friends')
        .select('friend_id')
        .eq('user_id', userId)
        .eq('status', 'accepted')

      if (friendships && friendships.length > 0) {
        const friendIds = friendships.map(f => f.friend_id)

        const { data: friends } = await supabase
          .from('users')
          .select('*')
          .in('id', friendIds)

        if (friends) {
          set({ friends })
        }
      } else {
        set({ friends: [] })
      }
    } catch (error) {
      console.error('获取好友列表失败:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  fetchFriendRequests: async (userId: string) => {
    set({ isLoading: true })
    try {
      const { data } = await supabase
        .from('friend_requests')
        .select(`
          *,
          from_user:users!friend_requests_from_user_id_fkey(*)
        `)
        .eq('to_user_id', userId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (data) {
        set({ friendRequests: data })
      }
    } catch (error) {
      console.error('获取好友请求失败:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  searchUsers: async (query: string, currentUserId: string) => {
    if (!query.trim()) {
      set({ searchResults: [] })
      return
    }

    set({ isLoading: true })
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .neq('id', currentUserId)
        .or(`email.ilike.%${query}%,nickname.ilike.%${query}%`)
        .limit(20)

      if (error) {
        console.error('搜索查询错误:', error)
      }

      if (data) {
        set({ searchResults: data })
      }
    } catch (error) {
      console.error('搜索用户失败:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  sendFriendRequest: async (fromUserId: string, toUserId: string, message?: string) => {
    set({ isLoading: true })
    try {
      // 检查是否已发送过请求
      const { data: existing } = await supabase
        .from('friend_requests')
        .select('*')
        .eq('from_user_id', fromUserId)
        .eq('to_user_id', toUserId)
        .single()

      if (existing) {
        throw new Error('已发送过好友请求')
      }

      // 检查是否已经是好友
      const { data: friendship } = await supabase
        .from('friends')
        .select('*')
        .eq('user_id', fromUserId)
        .eq('friend_id', toUserId)
        .single()

      if (friendship) {
        throw new Error('已经是好友了')
      }

      const { error } = await supabase
        .from('friend_requests')
        .insert({
          from_user_id: fromUserId,
          to_user_id: toUserId,
          message,
          status: 'pending',
        })

      if (error) throw error
    } catch (error: any) {
      console.error('发送好友请求失败:', error)
      throw new Error(error.message || '发送好友请求失败')
    } finally {
      set({ isLoading: false })
    }
  },

  acceptFriendRequest: async (requestId: string) => {
    set({ isLoading: true })
    try {
      // 获取请求详情
      const { data: request, error: fetchError } = await supabase
        .from('friend_requests')
        .select('*')
        .eq('id', requestId)
        .single()

      if (fetchError) throw fetchError
      if (!request) throw new Error('请求不存在')

      // 先创建双向好友关系（在 friend_requests 状态还是 pending 时，RLS 策略需要检查）
      const { error: friendsError } = await supabase.from('friends').insert([
        { user_id: request.from_user_id, friend_id: request.to_user_id, status: 'accepted' },
        { user_id: request.to_user_id, friend_id: request.from_user_id, status: 'accepted' },
      ])

      if (friendsError) throw friendsError

      // 再更新请求状态
      const { error: updateError } = await supabase
        .from('friend_requests')
        .update({ status: 'accepted' })
        .eq('id', requestId)

      if (updateError) throw updateError

      // 更新本地状态
      set((state) => ({
        friendRequests: state.friendRequests.filter(r => r.id !== requestId),
      }))

      // 重新获取好友列表
      await get().fetchFriends(request.to_user_id)
    } catch (error: any) {
      console.error('接受好友请求失败:', error)
      throw new Error(error.message || '接受好友请求失败')
    } finally {
      set({ isLoading: false })
    }
  },

  rejectFriendRequest: async (requestId: string) => {
    set({ isLoading: true })
    try {
      await supabase
        .from('friend_requests')
        .update({ status: 'rejected' })
        .eq('id', requestId)

      set((state) => ({
        friendRequests: state.friendRequests.filter(r => r.id !== requestId),
      }))
    } catch (error: any) {
      console.error('拒绝好友请求失败:', error)
      throw new Error(error.message || '拒绝好友请求失败')
    } finally {
      set({ isLoading: false })
    }
  },

  clearSearchResults: () => set({ searchResults: [] }),
}))
