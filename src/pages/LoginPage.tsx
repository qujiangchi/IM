import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MessageSquare, Eye, EyeOff, Mail } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, register, isLoading } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const from = location.state?.from?.pathname || '/chat'

  const validateForm = () => {
    if (!email.trim()) {
      setError('请输入邮箱地址')
      return false
    }

    // 邮箱格式验证
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('请输入有效的邮箱地址')
      return false
    }

    if (!password.trim()) {
      setError('请输入密码')
      return false
    }

    if (password.length < 6) {
      setError('密码至少需要6个字符')
      return false
    }

    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setError('')
    try {
      if (isRegister) {
        await register(email, password)
      } else {
        await login(email, password)
      }
      navigate(from, { replace: true })
    } catch (err: any) {
      if (err.message.includes('Invalid login credentials')) {
        setError('邮箱或密码错误')
      } else if (err.message.includes('User already registered')) {
        setError('该邮箱已注册，请直接登录')
      } else if (err.message.includes('Email not confirmed')) {
        setError('请先验证邮箱后再登录')
      } else {
        setError(err.message || (isRegister ? '注册失败' : '登录失败'))
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit()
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
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
            <MessageSquare className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">欢迎使用 TRAE</h1>
          <p className="text-text-secondary mt-2">
            {isRegister ? '创建账号开始聊天' : '登录以开始你的对话'}
          </p>
        </div>

        {/* 登录/注册表单 */}
        <div className="bg-bg-secondary rounded-2xl p-6 shadow-xl border border-border-primary">
          <div className="space-y-4">
            {/* 邮箱 */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                邮箱地址
              </label>
              <Input
                type="email"
                placeholder="请输入邮箱地址"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                leftIcon={<Mail className="w-4 h-4" />}
              />
            </div>

            {/* 密码 */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                密码
              </label>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-text-muted hover:text-text-secondary transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                }
              />
              {isRegister && (
                <p className="text-xs text-text-muted mt-1">密码至少6个字符</p>
              )}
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
              {isLoading ? (isRegister ? '注册中...' : '登录中...') : (isRegister ? '注册' : '登录')}
            </Button>
          </div>

          {/* 切换登录/注册 */}
          <div className="mt-6 text-center">
            <p className="text-text-secondary text-sm">
              {isRegister ? '已有账号？' : '还没有账号？'}
              <button
                onClick={() => {
                  setIsRegister(!isRegister)
                  setError('')
                }}
                className="text-accent hover:underline ml-1"
              >
                {isRegister ? '立即登录' : '立即注册'}
              </button>
            </p>
          </div>
        </div>

        {/* 底部提示 */}
        <p className="text-center text-text-muted text-sm mt-6">
          登录即表示您同意我们的
          <a href="#" className="text-accent hover:underline">服务条款</a>
          和
          <a href="#" className="text-accent hover:underline">隐私政策</a>
        </p>
      </div>
    </div>
  )
}
