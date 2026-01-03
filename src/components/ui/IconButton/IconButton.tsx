import React from 'react'
import { cn } from '@/utils/cn'

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'ghost' | 'accent'
  active?: boolean
  children: React.ReactNode
}

const sizeStyles = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
}

const iconSizeStyles = {
  sm: '[&>svg]:w-4 [&>svg]:h-4',
  md: '[&>svg]:w-5 [&>svg]:h-5',
  lg: '[&>svg]:w-6 [&>svg]:h-6',
}

const variantStyles = {
  default: `
    text-text-secondary hover:text-text-primary
    hover:bg-bg-hover
  `,
  ghost: `
    text-text-muted hover:text-text-secondary
    hover:bg-bg-hover/50
  `,
  accent: `
    text-accent hover:text-accent/80
    hover:bg-accent/10
  `,
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      size = 'md',
      variant = 'default',
      active = false,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center',
          'rounded-lg',
          'transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
          'active:scale-95',
          sizeStyles[size],
          iconSizeStyles[size],
          variantStyles[variant],
          active && 'bg-bg-hover text-accent',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

IconButton.displayName = 'IconButton'
