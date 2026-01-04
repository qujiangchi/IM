# TRAE IM 项目 TDD 实践指南

## 目录

1. [TDD 红绿重构概述](#1-tdd-红绿重构概述)
2. [项目测试环境搭建](#2-项目测试环境搭建)
3. [功能切入点选择建议](#3-功能切入点选择建议)
4. [消息发送功能 TDD 实践](#4-消息发送功能-tdd-实践)
5. [测试设计原则](#5-测试设计原则)
6. [常见问题与解决方案](#6-常见问题与解决方案)

---

## 1. TDD 红绿重构概述

### 1.1 什么是红绿重构

TDD（Test-Driven Development）的核心循环被称为"红绿重构"：

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│    ┌─────────┐      ┌─────────┐      ┌─────────────┐       │
│    │   RED   │ ──▶  │  GREEN  │ ──▶  │  REFACTOR   │       │
│    │ (失败)  │      │  (通过) │      │   (重构)    │       │
│    └─────────┘      └─────────┘      └─────────────┘       │
│         ▲                                   │               │
│         └───────────────────────────────────┘               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

| 阶段 | 描述 | 目标 |
|------|------|------|
| **RED** | 先写一个会失败的测试 | 明确需求，定义期望行为 |
| **GREEN** | 用最简单的代码让测试通过 | 快速实现功能，不追求完美 |
| **REFACTOR** | 在测试保护下重构代码 | 改进代码质量，消除重复 |

### 1.2 TDD 的核心原则

1. **先写测试，后写实现**：在编写任何生产代码之前，先写一个失败的测试
2. **只写让测试通过的最少代码**：不要过度设计，不要提前优化
3. **小步前进**：每次只关注一个小功能点
4. **频繁重构**：在绿灯状态下持续改进代码结构

---

## 2. 项目测试环境搭建

### 2.1 当前项目状态

项目已安装测试依赖：
- `vitest` - 测试框架
- `@testing-library/react` - React 组件测试
- `@testing-library/jest-dom` - DOM 断言扩展
- `@testing-library/user-event` - 用户交互模拟

### 2.2 需要添加的配置

#### 2.2.1 创建 vitest.config.ts

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

#### 2.2.2 创建测试 setup 文件

```typescript
// src/test/setup.ts
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: vi.fn(),
    })),
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
    },
  },
}))
```

#### 2.2.3 添加 npm scripts

```json
// package.json 中添加
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

### 2.3 推荐的目录结构

```
src/
├── stores/
│   ├── chatStore.ts
│   └── __tests__/
│       └── chatStore.test.ts      # Store 单元测试
├── components/
│   └── features/
│       └── chat/
│           ├── MessageInput/
│           │   ├── MessageInput.tsx
│           │   └── MessageInput.test.tsx  # 组件测试
├── utils/
│   ├── messageUtils.ts            # 纯函数工具
│   └── __tests__/
│       └── messageUtils.test.ts   # 工具函数测试
└── test/
    ├── setup.ts                   # 测试配置
    ├── mocks/                     # Mock 数据
    │   └── supabase.ts
    └── helpers/                   # 测试辅助函数
        └── renderWithProviders.tsx
```

---

## 3. 功能切入点选择建议

### 3.1 推荐的切入点优先级

| 优先级 | 功能模块 | 适合 TDD 的原因 |
|--------|----------|-----------------|
| **1** | 纯工具函数 | 无副作用，输入输出明确，最容易测试 |
| **2** | 消息发送核心逻辑 | 业务核心，状态转换清晰 |
| **3** | Store Actions | 状态管理逻辑，可 Mock 外部依赖 |
| **4** | 表单验证 | 规则明确，边界清晰 |
| **5** | UI 组件交互 | 需要组件渲染，复杂度较高 |

### 3.2 为什么选择消息发送功能

消息发送功能是理想的 TDD 切入点，原因如下：

1. **状态流转清晰**：`sending` → `sent` / `failed`
2. **边界条件明确**：空消息、网络错误、超时等
3. **可拆分为纯函数**：消息构造、状态更新、乐观更新逻辑
4. **业务价值高**：IM 应用的核心功能
5. **可测试性好**：通过 Mock Supabase 隔离外部依赖

---

## 4. 消息发送功能 TDD 实践

### 4.1 功能分析

当前 `sendMessage` 函数的职责：

```
用户输入消息
    │
    ▼
┌───────────────────┐
│ 1. 创建临时消息   │ ← 乐观更新
│    (status: sending)
└───────────────────┘
    │
    ▼
┌───────────────────┐
│ 2. 添加到本地状态 │
└───────────────────┘
    │
    ▼
┌───────────────────┐
│ 3. 发送到服务器   │ ← 异步操作
└───────────────────┘
    │
    ├─── 成功 ───▶ 更新消息 (status: sent)
    │
    └─── 失败 ───▶ 移除临时消息
```

### 4.2 TDD 循环设计

我们将 `sendMessage` 功能拆分为多个小循环，每个循环遵循红绿重构：

---

#### 循环 1：消息构造函数

**目标**：创建一个纯函数来构造临时消息对象

##### RED - 写失败的测试

```typescript
// src/utils/__tests__/messageUtils.test.ts
import { describe, it, expect } from 'vitest'
import { createTempMessage } from '../messageUtils'

describe('createTempMessage', () => {
  it('应该创建一个带有 sending 状态的临时消息', () => {
    const message = createTempMessage({
      content: 'Hello',
      senderId: 'user-123',
      conversationId: 'conv-456',
    })

    expect(message.content).toBe('Hello')
    expect(message.sender_id).toBe('user-123')
    expect(message.conversation_id).toBe('conv-456')
    expect(message.status).toBe('sending')
    expect(message.id).toMatch(/^temp-/)
    expect(message.sent_at).toBeDefined()
  })
})
```

运行测试，预期失败：`createTempMessage is not defined`

##### GREEN - 最小实现

```typescript
// src/utils/messageUtils.ts
import type { Message } from '@/types'

interface CreateTempMessageParams {
  content: string
  senderId: string
  conversationId: string
}

export function createTempMessage(params: CreateTempMessageParams): Message {
  return {
    id: `temp-${Date.now()}`,
    content: params.content,
    sender_id: params.senderId,
    conversation_id: params.conversationId,
    sent_at: new Date().toISOString(),
    status: 'sending',
  }
}
```

运行测试，预期通过。

##### REFACTOR - 重构

此时代码已经很简洁，可以考虑：
- 是否需要更可预测的 ID 生成（用于测试）
- 是否需要添加类型导出

---

#### 循环 2：消息验证

**目标**：验证消息内容的有效性

##### RED - 写失败的测试

```typescript
// src/utils/__tests__/messageUtils.test.ts
describe('validateMessageContent', () => {
  it('应该拒绝空消息', () => {
    const result = validateMessageContent('')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('消息内容不能为空')
  })

  it('应该拒绝纯空白消息', () => {
    const result = validateMessageContent('   ')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('消息内容不能为空')
  })

  it('应该接受有效消息', () => {
    const result = validateMessageContent('Hello')
    expect(result.valid).toBe(true)
    expect(result.error).toBeUndefined()
  })

  it('应该拒绝超长消息', () => {
    const longMessage = 'a'.repeat(5001)
    const result = validateMessageContent(longMessage)
    expect(result.valid).toBe(false)
    expect(result.error).toBe('消息内容不能超过5000字符')
  })
})
```

##### GREEN - 最小实现

```typescript
// src/utils/messageUtils.ts
interface ValidationResult {
  valid: boolean
  error?: string
}

export function validateMessageContent(content: string): ValidationResult {
  const trimmed = content.trim()

  if (!trimmed) {
    return { valid: false, error: '消息内容不能为空' }
  }

  if (trimmed.length > 5000) {
    return { valid: false, error: '消息内容不能超过5000字符' }
  }

  return { valid: true }
}
```

##### REFACTOR

考虑是否需要：
- 提取常量 `MAX_MESSAGE_LENGTH = 5000`
- 支持自定义验证规则

---

#### 循环 3：Store 的乐观更新

**目标**：测试 `addMessage` action 的状态更新

##### RED - 写失败的测试

```typescript
// src/stores/__tests__/chatStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useChatStore } from '../chatStore'

describe('chatStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useChatStore.setState({
      conversations: [],
      activeConversationId: null,
      messages: {},
      isLoading: false,
    })
  })

  describe('addMessage', () => {
    it('应该将消息添加到对应会话', () => {
      const message = {
        id: 'msg-1',
        content: 'Hello',
        sender_id: 'user-1',
        conversation_id: 'conv-1',
        sent_at: '2024-01-01T00:00:00Z',
        status: 'sending' as const,
      }

      useChatStore.getState().addMessage(message)

      const messages = useChatStore.getState().messages['conv-1']
      expect(messages).toHaveLength(1)
      expect(messages[0]).toEqual(message)
    })

    it('应该追加到已有消息列表', () => {
      // 先添加一条消息
      useChatStore.setState({
        messages: {
          'conv-1': [{
            id: 'msg-0',
            content: 'First',
            sender_id: 'user-1',
            conversation_id: 'conv-1',
            sent_at: '2024-01-01T00:00:00Z',
            status: 'sent' as const,
          }],
        },
      })

      const newMessage = {
        id: 'msg-1',
        content: 'Second',
        sender_id: 'user-1',
        conversation_id: 'conv-1',
        sent_at: '2024-01-01T00:01:00Z',
        status: 'sending' as const,
      }

      useChatStore.getState().addMessage(newMessage)

      const messages = useChatStore.getState().messages['conv-1']
      expect(messages).toHaveLength(2)
      expect(messages[1].content).toBe('Second')
    })
  })
})
```

##### GREEN & REFACTOR

`addMessage` 已经实现，测试应该直接通过。这种情况下，TDD 帮助我们：
- 验证现有实现是否符合预期
- 作为回归测试保护重构

---

#### 循环 4：发送消息完整流程

**目标**：测试 `sendMessage` 的完整流程，包括 Mock 外部依赖

##### RED - 写失败的测试

```typescript
// src/stores/__tests__/chatStore.test.ts
import { vi } from 'vitest'
import { supabase } from '@/lib/supabase'

describe('sendMessage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.setState({
      conversations: [],
      activeConversationId: null,
      messages: {},
      isLoading: false,
    })
  })

  it('应该先添加 sending 状态的临时消息', async () => {
    // Mock Supabase 返回成功
    vi.mocked(supabase.from).mockReturnValue({
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: {
          id: 'real-msg-id',
          content: 'Hello',
          user_id: 'user-1',
          conversation_id: 'conv-1',
          created_at: '2024-01-01T00:00:00Z',
        },
        error: null,
      }),
    } as any)

    // 开始发送但不等待完成
    const promise = useChatStore.getState().sendMessage('conv-1', 'Hello', 'user-1')

    // 立即检查状态 - 应该有临时消息
    const messagesAfterOptimistic = useChatStore.getState().messages['conv-1']
    expect(messagesAfterOptimistic).toHaveLength(1)
    expect(messagesAfterOptimistic[0].status).toBe('sending')
    expect(messagesAfterOptimistic[0].id).toMatch(/^temp-/)

    await promise
  })

  it('发送成功后应该更新消息状态为 sent', async () => {
    const mockResponse = {
      id: 'real-msg-id',
      content: 'Hello',
      user_id: 'user-1',
      conversation_id: 'conv-1',
      created_at: '2024-01-01T00:00:00Z',
    }

    vi.mocked(supabase.from).mockReturnValue({
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: mockResponse,
        error: null,
      }),
    } as any)

    await useChatStore.getState().sendMessage('conv-1', 'Hello', 'user-1')

    const messages = useChatStore.getState().messages['conv-1']
    expect(messages).toHaveLength(1)
    expect(messages[0].status).toBe('sent')
    expect(messages[0].id).toBe('real-msg-id')
  })

  it('发送失败后应该移除临时消息', async () => {
    vi.mocked(supabase.from).mockReturnValue({
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: null,
        error: { message: 'Network error' },
      }),
    } as any)

    await useChatStore.getState().sendMessage('conv-1', 'Hello', 'user-1')

    const messages = useChatStore.getState().messages['conv-1']
    expect(messages).toHaveLength(0)
  })
})
```

##### GREEN

当前实现应该能通过大部分测试。如果有测试失败，按照 TDD 原则修复代码。

##### REFACTOR

在所有测试通过后，可以考虑：
- 提取 `sendMessage` 中的纯逻辑为独立函数
- 改进错误处理机制
- 添加重试逻辑

---

### 4.3 完整的测试矩阵

| 测试场景 | 输入 | 预期行为 | 测试类型 |
|----------|------|----------|----------|
| 正常发送 | 有效消息 | 状态: sending → sent | 集成测试 |
| 空消息 | 空字符串 | 验证失败，不发送 | 单元测试 |
| 超长消息 | >5000字符 | 验证失败，不发送 | 单元测试 |
| 网络错误 | - | 状态: sending → 移除 | 集成测试 |
| 并发发送 | 多条消息 | 各自独立处理 | 集成测试 |
| 断网恢复 | - | 支持重发 | E2E测试 |

---

## 5. 测试设计原则

### 5.1 测试命名规范

```typescript
// 格式: 应该 + 行为描述 + [条件]
it('应该创建带有 sending 状态的临时消息')
it('应该在发送成功后更新状态为 sent')
it('应该在发送失败时移除临时消息')
it('应该拒绝空消息')
```

### 5.2 测试结构 (AAA 模式)

```typescript
it('应该...', () => {
  // Arrange - 准备测试数据和环境
  const input = { ... }

  // Act - 执行被测试的操作
  const result = functionUnderTest(input)

  // Assert - 验证结果
  expect(result).toEqual(expected)
})
```

### 5.3 Mock 策略

| 依赖类型 | Mock 策略 | 示例 |
|----------|-----------|------|
| 外部 API (Supabase) | 完全 Mock | `vi.mock('@/lib/supabase')` |
| 时间/随机数 | 使用 fake timers | `vi.useFakeTimers()` |
| 其他 Store | 按需 Mock 或使用真实 Store | 取决于测试目标 |
| 浏览器 API | 使用 jsdom 环境 | 自动处理 |

### 5.4 测试覆盖率目标

| 代码类型 | 建议覆盖率 | 原因 |
|----------|-----------|------|
| 纯工具函数 | 100% | 无副作用，容易测试 |
| Store Actions | 80%+ | 核心业务逻辑 |
| UI 组件 | 60%+ | 关注交互和关键路径 |
| 类型定义 | N/A | 不需要测试 |

---

## 6. 常见问题与解决方案

### 6.1 测试异步代码

```typescript
// 错误 - 不等待异步操作
it('应该发送消息', () => {
  sendMessage('conv-1', 'Hello', 'user-1')
  expect(messages).toHaveLength(1) // 可能失败
})

// 正确 - 使用 async/await
it('应该发送消息', async () => {
  await sendMessage('conv-1', 'Hello', 'user-1')
  expect(messages).toHaveLength(1)
})
```

### 6.2 测试 Zustand Store

```typescript
// 在每个测试前重置状态
beforeEach(() => {
  useChatStore.setState({
    conversations: [],
    messages: {},
    // ... 初始状态
  })
})

// 或使用 zustand 的 persist 中间件的 clearStorage
```

### 6.3 处理时间相关的测试

```typescript
import { vi, beforeEach, afterEach } from 'vitest'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2024-01-01T00:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

it('应该使用当前时间作为发送时间', () => {
  const message = createTempMessage({ ... })
  expect(message.sent_at).toBe('2024-01-01T00:00:00.000Z')
})
```

### 6.4 测试失败时的调试

1. 使用 `console.log` 或 `vi.spyOn(console, 'log')`
2. 使用 `test.only` 只运行单个测试
3. 使用 `--reporter=verbose` 查看详细输出
4. 在 VSCode 中使用 Vitest 插件进行断点调试

---

## 附录：快速参考卡片

### TDD 红绿重构检查清单

```
□ RED 阶段
  □ 测试描述清晰表达期望行为
  □ 测试确实会失败（不是假阳性）
  □ 失败原因是功能未实现（不是测试写错）

□ GREEN 阶段
  □ 只写让测试通过的最少代码
  □ 不要提前优化
  □ 不要实现测试未要求的功能

□ REFACTOR 阶段
  □ 测试仍然通过
  □ 代码更清晰/简洁
  □ 没有引入新功能
```

### 消息发送功能测试清单

```
□ 单元测试
  □ createTempMessage 创建正确的消息结构
  □ validateMessageContent 处理各种边界情况
  □ addMessage 正确更新状态

□ 集成测试
  □ sendMessage 乐观更新
  □ sendMessage 成功流程
  □ sendMessage 失败处理

□ 边界测试
  □ 空消息
  □ 超长消息
  □ 并发发送
```
