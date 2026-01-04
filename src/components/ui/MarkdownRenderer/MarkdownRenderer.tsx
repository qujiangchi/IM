import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/utils/cn'

interface MarkdownRendererProps {
  content: string
  className?: string
  isOwn?: boolean
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className,
  isOwn = false,
}) => {
  return (
    <div className={cn('markdown-content', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // 段落
          p: ({ children }) => (
            <p className="text-sm leading-relaxed mb-1 last:mb-0">{children}</p>
          ),
          // 标题
          h1: ({ children }) => (
            <h1 className="text-lg font-bold mb-2">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-bold mb-2">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-bold mb-1">{children}</h3>
          ),
          // 链接
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'underline hover:opacity-80',
                isOwn ? 'text-white/90' : 'text-accent'
              )}
            >
              {children}
            </a>
          ),
          // 代码块
          code: ({ className: codeClassName, children, ...props }) => {
            const isInline = !codeClassName
            if (isInline) {
              return (
                <code
                  className={cn(
                    'px-1.5 py-0.5 rounded text-xs font-mono',
                    isOwn ? 'bg-white/20' : 'bg-bg-tertiary'
                  )}
                  {...props}
                >
                  {children}
                </code>
              )
            }
            return (
              <code
                className={cn(
                  'block p-2 rounded text-xs font-mono overflow-x-auto my-2',
                  isOwn ? 'bg-white/20' : 'bg-bg-tertiary'
                )}
                {...props}
              >
                {children}
              </code>
            )
          },
          // 预格式化代码块
          pre: ({ children }) => (
            <pre className="overflow-x-auto">{children}</pre>
          ),
          // 列表
          ul: ({ children }) => (
            <ul className="list-disc list-inside text-sm my-1 space-y-0.5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside text-sm my-1 space-y-0.5">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="text-sm">{children}</li>
          ),
          // 引用
          blockquote: ({ children }) => (
            <blockquote
              className={cn(
                'border-l-2 pl-2 my-1 italic',
                isOwn ? 'border-white/50' : 'border-accent/50'
              )}
            >
              {children}
            </blockquote>
          ),
          // 粗体
          strong: ({ children }) => (
            <strong className="font-bold">{children}</strong>
          ),
          // 斜体
          em: ({ children }) => (
            <em className="italic">{children}</em>
          ),
          // 删除线
          del: ({ children }) => (
            <del className="line-through opacity-70">{children}</del>
          ),
          // 分割线
          hr: () => (
            <hr className={cn(
              'my-2 border-t',
              isOwn ? 'border-white/30' : 'border-border-primary'
            )} />
          ),
          // 表格
          table: ({ children }) => (
            <div className="overflow-x-auto my-2">
              <table className="text-xs border-collapse">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className={cn(
              'border px-2 py-1 font-bold text-left',
              isOwn ? 'border-white/30' : 'border-border-primary'
            )}>
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className={cn(
              'border px-2 py-1',
              isOwn ? 'border-white/30' : 'border-border-primary'
            )}>
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

MarkdownRenderer.displayName = 'MarkdownRenderer'
