import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { MessageSquare, Camera } from 'lucide-react'

export default function ProfileSetupPage() {
  const navigate = useNavigate()
  const { user, updateProfile, isLoading } = useAuthStore()

  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!nickname.trim()) {
      setError('请输入昵称')
      return
    }

    if (nickname.length < 2 || nickname.length > 20) {
      setError('昵称长度应为2-20个字符')
      return
    }

    setError('')
    try {
      await updateProfile({ nickname: nickname.trim() })
      navigate('/chat', { replace: true })
    } catch (err: any) {
      setError(err.message || '设置失败')
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
            <MessageSquare className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">完善个人资料</h1>
          <p className="text-text-secondary mt-2">设置你的昵称，让朋友更容易找到你</p>
        </div>

        {/* 表单 */}
        <div className="bg-bg-secondary rounded-2xl p-6 shadow-xl border border-border-primary">
          <div className="space-y-6">
            {/* 头像 */}
            <div className="flex justify-center">
              <div className="relative group cursor-pointer">
                <Avatar
                  src={user?.avatar_url}
                  name={nickname || user?.email || '用户'}
                  size="xl"
                />
                <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            {/* 邮箱（只读） */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                邮箱地址
              </label>
              <Input
                type="email"
                value={user?.email || ''}
                disabled
              />
            </div>

            {/* 昵称 */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                昵称 <span className="text-status-error">*</span>
              </label>
              <Input
                type="text"
                placeholder="请输入你的昵称"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={20}
              />
              <p className="text-xs text-text-muted mt-1">2-20个字符</p>
            </div>

            {error && (
              <p className="text-sm text-status-error">{error}</p>
            )}

            <Button
              variant="primary"
              fullWidth
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? '保存中...' : '开始使用'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
