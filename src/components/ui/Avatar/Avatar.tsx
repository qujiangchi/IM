import React, { useState } from 'react'
import { cn } from '@/utils/cn'

export interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  status?: 'online' | 'offline' | 'away' | 'busy'
  fallback?: string
  className?: string
}

const sizeStyles = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-14 h-14 text-lg',
}

const statusSizeStyles = {
  xs: 'w-2 h-2 -right-0.5 -bottom-0.5',
  sm: 'w-2.5 h-2.5 -right-0.5 -bottom-0.5',
  md: 'w-3 h-3 -right-0.5 -bottom-0.5',
  lg: 'w-3.5 h-3.5 right-0 bottom-0',
  xl: 'w-4 h-4 right-0 bottom-0',
}

const statusColorStyles = {
  online: 'bg-status-online',
  offline: 'bg-status-offline',
  away: 'bg-status-away',
  busy: 'bg-status-busy',
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name,
  size = 'md',
  status,
  fallback,
  className,
}) => {
  const [imageError, setImageError] = useState(false)

  const displayName = name || alt || '用户'

  const getFallbackText = () => {
    if (fallback) return fallback.slice(0, 2).toUpperCase()
    if (name) return name.slice(0, 2).toUpperCase()
    if (alt) return alt.slice(0, 2).toUpperCase()
    return '?'
  }

  const showFallback = !src || imageError

  return (
    <div className={cn('relative inline-flex flex-shrink-0', className)}>
      <div
        className={cn(
          'rounded-full overflow-hidden',
          'flex items-center justify-center',
          'bg-gradient-to-br from-accent/30 to-purple-500/30',
          'ring-1 ring-border-primary',
          sizeStyles[size]
        )}
      >
        {showFallback ? (
          <span className="font-semibold text-accent select-none">
            {getFallbackText()}
          </span>
        ) : (
          <img
            src={src}
            alt={displayName}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}
      </div>
      {status && (
        <span
          className={cn(
            'absolute rounded-full',
            'ring-2 ring-bg-primary',
            statusSizeStyles[size],
            statusColorStyles[status],
            status === 'online' && 'animate-pulse'
          )}
        />
      )}
    </div>
  )
}

Avatar.displayName = 'Avatar'
