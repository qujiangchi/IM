import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { supabase } from '@/lib/supabase'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isInitialized: boolean

  // Actions
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  initialize: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,

      setUser: (user) => set({
        user,
        isAuthenticated: !!user
      }),

      setLoading: (isLoading) => set({ isLoading }),

      initialize: async () => {
        try {
          set({ isLoading: true })

          const { data: { session } } = await supabase.auth.getSession()

          if (session?.user) {
            // 获取用户资料
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single()

            if (profile) {
              set({
                user: profile,
                isAuthenticated: true
              })
            }
          }
        } catch (error) {
          console.error('初始化失败:', error)
        } finally {
          set({ isLoading: false, isInitialized: true })
        }
      },

      register: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          // 注册新用户
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
          })

          if (error) throw error

          if (data.user) {
            // 创建用户资料
            const newUser: User = {
              id: data.user.id,
              email,
              nickname: '',
              status: 'online',
              created_at: new Date().toISOString(),
            }

            const { error: profileError } = await supabase
              .from('users')
              .insert(newUser)

            if (profileError) {
              console.error('创建用户资料失败:', profileError)
            }

            set({
              user: newUser,
              isAuthenticated: true
            })
          }
        } catch (error: any) {
          console.error('注册失败:', error)
          throw new Error(error.message || '注册失败')
        } finally {
          set({ isLoading: false })
        }
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          })

          if (error) throw error

          if (data.user) {
            // 检查用户资料是否存在
            const { data: existingUser } = await supabase
              .from('users')
              .select('*')
              .eq('id', data.user.id)
              .single()

            if (existingUser) {
              // 更新在线状态
              const { error: updateError } = await supabase
                .from('users')
                .update({ status: 'online' })
                .eq('id', data.user.id)

              if (updateError) {
                console.error('更新在线状态失败:', updateError)
              }

              set({
                user: { ...existingUser, status: 'online' },
                isAuthenticated: true
              })
            } else {
              // 用户资料不存在，创建新资料
              const newUser: User = {
                id: data.user.id,
                email,
                nickname: '',
                status: 'online',
                created_at: new Date().toISOString(),
              }

              await supabase.from('users').insert(newUser)

              set({
                user: newUser,
                isAuthenticated: true
              })
            }
          }
        } catch (error: any) {
          console.error('登录失败:', error)
          throw new Error(error.message || '登录失败')
        } finally {
          set({ isLoading: false })
        }
      },

      logout: async () => {
        set({ isLoading: true })
        try {
          const { user } = get()

          if (user) {
            // 更新离线状态
            await supabase
              .from('users')
              .update({ status: 'offline' })
              .eq('id', user.id)
          }

          await supabase.auth.signOut()

          set({
            user: null,
            isAuthenticated: false
          })
        } catch (error) {
          console.error('登出失败:', error)
        } finally {
          set({ isLoading: false })
        }
      },

      updateProfile: async (data: Partial<User>) => {
        const { user } = get()
        if (!user) return

        set({ isLoading: true })
        try {
          const { error } = await supabase
            .from('users')
            .upsert({
              ...user,
              ...data,
              updated_at: new Date().toISOString(),
            })

          if (error) throw error

          set({
            user: { ...user, ...data }
          })
        } catch (error: any) {
          console.error('更新资料失败:', error)
          throw new Error(error.message || '更新资料失败')
        } finally {
          set({ isLoading: false })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
