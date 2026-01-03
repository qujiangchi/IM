import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { supabase } from '@/lib/supabase'
import {
  Camera,
  Edit2,
  LogOut,
  Save,
  X,
  User,
  Mail,
  Shield
} from 'lucide-react'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, updateProfile, logout, isLoading } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [nickname, setNickname] = useState(user?.nickname || '')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  const handleSave = async () => {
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
      setSuccess('资料更新成功')
      setIsEditing(false)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.message || '更新失败')
    }
  }

  const handleCancel = () => {
    setNickname(user?.nickname || '')
    setIsEditing(false)
    setError('')
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user?.id) return

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件')
      return
    }

    // 验证文件大小 (最大 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('图片大小不能超过 2MB')
      return
    }

    setUploadingAvatar(true)
    setError('')

    try {
      // 生成唯一文件名
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `avatars/${fileName}`

      // 上传到 Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // 获取公开 URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      // 更新用户资料
      await updateProfile({ avatar_url: publicUrl })
      setSuccess('头像更新成功')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.message || '上传失败')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full">
      {/* 左侧面板 */}
      <div className="w-80 border-r border-border-primary flex flex-col bg-bg-secondary">
        <div className="p-4 border-b border-border-primary">
          <h2 className="text-lg font-semibold text-text-primary">个人资料</h2>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 p-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-bg-hover text-text-primary">
            <User className="w-5 h-5" />
            基本信息
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors">
            <Shield className="w-5 h-5" />
            隐私设置
          </button>
        </nav>

        {/* 退出登录 */}
        <div className="p-4 border-t border-border-primary">
          <Button
            variant="secondary"
            fullWidth
            onClick={handleLogout}
            disabled={isLoading}
          >
            <LogOut className="w-4 h-4 mr-2" />
            退出登录
          </Button>
        </div>
      </div>

      {/* 右侧内容 */}
      <div className="flex-1 bg-bg-primary overflow-y-auto">
        <div className="max-w-xl mx-auto p-8">
          {/* 头像区域 */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative group">
              <Avatar
                src={user?.avatar_url}
                name={user?.nickname || '用户'}
                size="xl"
              />
              <button
                onClick={handleAvatarClick}
                disabled={uploadingAvatar}
                className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:cursor-not-allowed"
              >
                {uploadingAvatar ? (
                  <span className="text-white text-sm">上传中...</span>
                ) : (
                  <Camera className="w-6 h-6 text-white" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <p className="text-text-muted text-sm mt-2">点击更换头像</p>
          </div>

          {/* 提示信息 */}
          {error && (
            <div className="mb-4 p-4 bg-status-error/10 border border-status-error/20 rounded-lg">
              <p className="text-sm text-status-error">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 bg-status-online/10 border border-status-online/20 rounded-lg">
              <p className="text-sm text-status-online">{success}</p>
            </div>
          )}

          {/* 表单 */}
          <div className="bg-bg-secondary rounded-2xl p-6 shadow-lg border border-border-primary">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-text-primary">基本信息</h3>
              {!isEditing ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="w-4 h-4 mr-1" />
                  编辑
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancel}
                  >
                    <X className="w-4 h-4 mr-1" />
                    取消
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSave}
                    disabled={isLoading}
                  >
                    <Save className="w-4 h-4 mr-1" />
                    保存
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {/* 邮箱 */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Mail className="w-4 h-4" />
                  邮箱地址
                </label>
                <Input
                  type="email"
                  value={user?.email || ''}
                  disabled
                />
                <p className="text-xs text-text-muted mt-1">邮箱地址不可修改</p>
              </div>

              {/* 昵称 */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <User className="w-4 h-4" />
                  昵称
                </label>
                {isEditing ? (
                  <>
                    <Input
                      type="text"
                      placeholder="请输入昵称"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      maxLength={20}
                    />
                    <p className="text-xs text-text-muted mt-1">2-20个字符</p>
                  </>
                ) : (
                  <div className="px-4 py-3 bg-bg-primary rounded-lg border border-border-primary">
                    <span className="text-text-primary">{user?.nickname || '未设置'}</span>
                  </div>
                )}
              </div>

              {/* 状态 */}
              <div>
                <label className="text-sm font-medium text-text-secondary mb-2 block">
                  在线状态
                </label>
                <div className="px-4 py-3 bg-bg-primary rounded-lg border border-border-primary flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    user?.status === 'online' ? 'bg-status-online' : 'bg-status-offline'
                  }`} />
                  <span className="text-text-primary">
                    {user?.status === 'online' ? '在线' : '离线'}
                  </span>
                </div>
              </div>

              {/* 注册时间 */}
              <div>
                <label className="text-sm font-medium text-text-secondary mb-2 block">
                  注册时间
                </label>
                <div className="px-4 py-3 bg-bg-primary rounded-lg border border-border-primary">
                  <span className="text-text-primary">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString('zh-CN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : '未知'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
