import React from 'react'
import { cn } from '@/utils/cn'

export interface BadgeProps {
  count?: number
  max?: number
  dot?: boolean
  size?: 'sm' | 'md'
  variant?: 'default' | 'primary' | 'accent' | 'success' | 'warning' | 'danger'
  className?: string
  children?: React.ReactNode
}

const variantStyles = {
  default: 'bg-bg-hover text-text-secondary',
  primary: 'bg-accent text-white',
  accent: 'bg-accent text-white',
  success: 'bg-status-online text-white',
  warning: 'bg-status-away text-bg-primary',
  danger: 'bg-status-error text-white',
}

const sizeStyles = {
  sm: 'min-w-4 h-4 px-1 text-[10px]',
  md: 'min-w-5 h-5 px-1.5 text-xs',
}

export const Badge: React.FC<BadgeProps> = ({
  count,
  max = 99,
  dot = false,
  size = 'md',
  variant = 'accent',
  className,
  children,
}) => {
  const displayCount = count && count > max ? `${max}+` : count

  if (dot) {
    return (
      <span
        className={cn(
          'inline-flex w-2 h-2 rounded-full',
          variantStyles[variant],
          className
        )}
      />
    )
  }

  if (count !== undefined && count > 0) {
    return (
      <span
        className={cn(
          'inline-flex items-center justify-center',
          'rounded-full font-semibold',
          sizeStyles[size],
          variantStyles[variant],
          className
        )}
      >
        {displayCount}
      </span>
    )
  }

  if (children) {
    return (
      <span
        className={cn(
          'inline-flex items-center justify-center',
          'px-2 py-0.5 rounded-full',
          'text-xs font-medium',
          variantStyles[variant],
          className
        )}
      >
        {children}
      </span>
    )
  }

  return null
}

Badge.displayName = 'Badge'
