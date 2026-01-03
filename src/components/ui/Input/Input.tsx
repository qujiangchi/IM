import React, { forwardRef } from 'react'
import { cn } from '@/utils/cn'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  error?: string
  hint?: string
  size?: 'sm' | 'md' | 'lg'
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  containerClassName?: string
}

const sizeStyles = {
  sm: 'h-9 text-xs px-3',
  md: 'h-11 text-sm px-4',
  lg: 'h-12 text-base px-4',
}

const iconSizeStyles = {
  sm: 'pl-9',
  md: 'pl-11',
  lg: 'pl-12',
}

const rightIconSizeStyles = {
  sm: 'pr-9',
  md: 'pr-11',
  lg: 'pr-12',
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      size = 'md',
      leftIcon,
      rightIcon,
      className,
      containerClassName,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-text-secondary"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={cn(
              // Base styles
              'w-full rounded-lg',
              'bg-bg-secondary',
              'border border-border-primary',
              'text-text-primary placeholder:text-text-muted',
              'font-normal',
              // Transitions
              'transition-all duration-200',
              // Focus styles
              'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent',
              // Hover styles
              'hover:border-border-secondary',
              // Error styles
              error && 'border-status-error focus:border-status-error focus:ring-status-error',
              // Disabled styles
              disabled && 'opacity-50 cursor-not-allowed bg-bg-primary',
              // Size styles
              sizeStyles[size],
              // Icon padding
              leftIcon && iconSizeStyles[size],
              rightIcon && rightIconSizeStyles[size],
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
              {rightIcon}
            </div>
          )}
        </div>
        {(error || hint) && (
          <p
            className={cn(
              'text-xs',
              error ? 'text-status-error' : 'text-text-muted'
            )}
          >
            {error || hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
