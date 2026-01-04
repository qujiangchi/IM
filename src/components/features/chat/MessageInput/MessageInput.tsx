import React, { useState, useRef, useEffect } from 'react'
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react'
import { cn } from '@/utils/cn'
import { IconButton } from '@/components/ui/IconButton'

export interface MessageInputProps {
  onSend: (content: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

// Icons
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
)

const EmojiIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M8 14s1.5 2 4 2 4-2 4-2" />
    <line x1="9" y1="9" x2="9.01" y2="9" />
    <line x1="15" y1="9" x2="15.01" y2="9" />
  </svg>
)

const AttachIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
)

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  placeholder = '输入消息...',
  disabled = false,
  className,
}) => {
  const [content, setContent] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const emojiPickerRef = useRef<HTMLDivElement>(null)

  const adjustHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }

  useEffect(() => {
    adjustHeight()
  }, [content])

  // 点击外部关闭 emoji 选择器
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false)
      }
    }

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showEmojiPicker])

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    const trimmedContent = content.trim()
    if (trimmedContent && !disabled) {
      onSend(trimmedContent)
      setContent('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    const textarea = textareaRef.current
    if (textarea) {
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newContent = content.slice(0, start) + emojiData.emoji + content.slice(end)
      setContent(newContent)
      // 设置光标位置
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + emojiData.emoji.length
        textarea.focus()
      }, 0)
    } else {
      setContent(content + emojiData.emoji)
    }
  }

  const toggleEmojiPicker = () => {
    setShowEmojiPicker(!showEmojiPicker)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'relative flex items-end gap-2 p-4',
        'bg-bg-secondary',
        'border-t border-border-primary',
        'min-w-0',
        className
      )}
    >
      {/* Emoji 选择器弹窗 */}
      {showEmojiPicker && (
        <div
          ref={emojiPickerRef}
          className="absolute bottom-full left-4 mb-2 z-50"
        >
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            theme={Theme.DARK}
            width={320}
            height={400}
            searchPlaceholder="搜索表情..."
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      <IconButton
        type="button"
        variant="ghost"
        size="md"
        disabled={disabled}
        aria-label="添加附件"
        className="flex-shrink-0"
      >
        <AttachIcon />
      </IconButton>

      <div
        className={cn(
          'flex-1 flex items-end gap-2',
          'min-w-0',
          'bg-bg-primary',
          'rounded-2xl',
          'px-4 py-2',
          'border border-border-primary',
          'focus-within:border-accent focus-within:ring-1 focus-within:ring-accent',
          'transition-all duration-200'
        )}
      >
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className={cn(
            'flex-1 resize-none',
            'min-w-0',
            'bg-transparent',
            'text-sm text-text-primary placeholder:text-text-muted',
            'outline-none',
            'min-h-[24px] max-h-[120px]',
            'py-1',
            'overflow-hidden text-ellipsis'
          )}
        />
        <IconButton
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          aria-label="添加表情"
          className={cn('flex-shrink-0', showEmojiPicker && 'text-accent')}
          onClick={toggleEmojiPicker}
        >
          <EmojiIcon />
        </IconButton>
      </div>

      <IconButton
        type="submit"
        variant="accent"
        size="md"
        disabled={disabled || !content.trim()}
        aria-label="发送消息"
        className={cn(
          'flex-shrink-0',
          content.trim() && 'bg-accent text-white hover:bg-accent/90',
          'transition-all duration-200'
        )}
      >
        <SendIcon />
      </IconButton>
    </form>
  )
}

MessageInput.displayName = 'MessageInput'