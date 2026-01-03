import React, { useState, useEffect } from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export interface LoginFormProps {
  onLogin: (phone: string, otp: string) => Promise<void>
  onSwitchToRegister?: () => void
  className?: string
}

// Icons
const PhoneIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </svg>
)

const KeyIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </svg>
)

// Logo
const LogoIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill="url(#login-logo-gradient)" />
    <path
      d="M12 18C12 14.6863 14.6863 12 18 12H30C33.3137 12 36 14.6863 36 18V27C36 30.3137 33.3137 33 30 33H21L15 39V33H18C14.6863 33 12 30.3137 12 27V18Z"
      fill="white"
      fillOpacity="0.9"
    />
    <circle cx="18" cy="22.5" r="2.25" fill="#6366f1" />
    <circle cx="24" cy="22.5" r="2.25" fill="#6366f1" />
    <circle cx="30" cy="22.5" r="2.25" fill="#6366f1" />
    <defs>
      <linearGradient id="login-logo-gradient" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6366f1" />
        <stop offset="1" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>
  </svg>
)

export const LoginForm: React.FC<LoginFormProps> = ({
  onLogin,
  onSwitchToRegister,
  className,
}) => {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [isOtpSent, setIsOtpSent] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleSendOtp = () => {
    if (phone.length < 11) {
      setError('请输入有效的手机号码')
      return
    }
    setError('')
    setIsOtpSent(true)
    setCountdown(60)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone || !otp) {
      setError('请填写所有字段')
      return
    }
    setError('')
    setIsLoading(true)
    try {
      await onLogin(phone, otp)
    } catch (err) {
      setError('验证码错误')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className={cn(
        'min-h-screen flex items-center justify-center',
        'bg-background-primary',
        'relative overflow-hidden',
        className
      )}
    >
      {/* Ambient background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-primary/10 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative w-full max-w-md px-6">
        <div className="animate-slide-up">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 animate-float">
              <LogoIcon />
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              欢迎使用 TRAE
            </h1>
            <p className="text-text-secondary">
              登录以开始你的对话
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="手机号码"
              type="tel"
              placeholder="请输入手机号码"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<PhoneIcon />}
              size="lg"
              error={error && !isOtpSent ? error : undefined}
            />

            {isOtpSent && (
              <div className="animate-slide-up">
                <Input
                  label="验证码"
                  type="text"
                  placeholder="请输入6位验证码"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  leftIcon={<KeyIcon />}
                  size="lg"
                  maxLength={6}
                  error={error && isOtpSent ? error : undefined}
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={countdown > 0}
                    className={cn(
                      'text-xs font-medium',
                      countdown > 0 ? 'text-text-muted' : 'text-accent-primary hover:text-accent-secondary'
                    )}
                  >
                    {countdown > 0 ? `${countdown}秒后重新发送` : '重新发送'}
                  </button>
                </div>
              </div>
            )}

            {!isOtpSent ? (
              <Button
                type="button"
                onClick={handleSendOtp}
                fullWidth
                size="lg"
                className="mt-6"
              >
                发送验证码
              </Button>
            ) : (
              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={isLoading}
                className="mt-6"
              >
                登录
              </Button>
            )}
          </form>

          {/* Footer */}
          {onSwitchToRegister && (
            <div className="mt-8 text-center">
              <p className="text-sm text-text-tertiary">
                还没有账号？{' '}
                <button
                  onClick={onSwitchToRegister}
                  className="text-accent-primary hover:text-accent-secondary font-medium"
                >
                  立即注册
                </button>
              </p>
            </div>
          )}

          {/* Privacy notice */}
          <p className="mt-8 text-center text-2xs text-text-muted">
            继续即表示您同意我们的服务条款和隐私政策
          </p>
        </div>
      </div>
    </div>
  )
}

LoginForm.displayName = 'LoginForm'
