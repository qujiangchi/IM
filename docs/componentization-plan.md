# TRAE Chat 组件化开发计划

## 1. 项目架构概览

### 1.1 技术栈
- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS + Design Tokens
- **状态管理**：React Context API + Zustand
- **实时通信**：Supabase Realtime
- **后端服务**：Supabase (Auth, Database, Realtime)

### 1.2 项目目录结构

```
src/
├── app/                    # 应用入口和路由
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   ├── login/             # 登录页
│   ├── register/          # 注册页
│   └── chat/              # 聊天主页面
├── components/            # 组件目录
│   ├── ui/               # 基础UI组件
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.types.ts
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Card/
│   │   ├── Avatar/
│   │   ├── Badge/
│   │   ├── Loading/
│   │   ├── Toast/
│   │   └── Modal/
│   ├── layout/           # 布局组件
│   │   ├── Sidebar/
│   │   ├── Header/
│   │   └── MainLayout/
│   └── features/         # 业务组件
│       ├── auth/
│       │   ├── LoginForm/
│       │   ├── RegisterForm/
│       │   └── OTPInput/
│       ├── chat/
│       │   ├── ChatList/
│       │   ├── ChatWindow/
│       │   ├── MessageBubble/
│       │   ├── MessageInput/
│       │   └── ConversationHeader/
│       ├── contacts/
│       │   ├── ContactList/
│       │   ├── ContactItem/
│       │   ├── AddFriendModal/
│       │   └── FriendRequestList/
│       └── profile/
│           ├── UserProfile/
│           └── ProfileEditor/
├── hooks/                 # 自定义Hooks
│   ├── useAuth.ts
│   ├── useChat.ts
│   ├── useMessages.ts
│   ├── useContacts.ts
│   └── useRealtime.ts
├── stores/                # 状态管理
│   ├── authStore.ts
│   ├── chatStore.ts
│   └── uiStore.ts
├── services/              # API服务
│   ├── api/
│   │   ├── auth.ts
│   │   ├── messages.ts
│   │   ├── conversations.ts
│   │   └── users.ts
│   └── supabase/
│       ├── client.ts
│       └── realtime.ts
├── types/                 # TypeScript类型
│   ├── user.ts
│   ├── message.ts
│   ├── conversation.ts
│   └── common.ts
├── utils/                 # 工具函数
│   ├── formatters.ts
│   ├── validators.ts
│   └── helpers.ts
├── styles/                # 样式文件
│   ├── globals.css
│   └── tokens.css
└── lib/                   # 第三方库配置
    └── supabase.ts
```

## 2. 组件清单

### 2.1 基础UI组件

| 组件名称 | 描述 | Props | 优先级 |
|---------|------|-------|--------|
| **Button** | 按钮组件 | variant, size, loading, disabled, onClick | P0 |
| **Input** | 输入框 | type, label, error, placeholder, value, onChange | P0 |
| **Avatar** | 头像 | src, alt, size, status, fallback | P0 |
| **Badge** | 徽章/标记 | count, variant, dot | P1 |
| **Loading** | 加载指示器 | size, variant | P0 |
| **Toast** | 消息提示 | type, message, duration | P1 |
| **Modal** | 模态框 | open, onClose, title, children | P1 |
| **Card** | 卡片容器 | variant, padding, children | P1 |
| **Divider** | 分隔线 | orientation, variant | P2 |
| **IconButton** | 图标按钮 | icon, onClick, variant | P1 |

### 2.2 布局组件

| 组件名称 | 描述 | 优先级 |
|---------|------|--------|
| **MainLayout** | 主应用布局，包含侧边栏和主内容区 | P0 |
| **Sidebar** | 左侧导航栏，包含功能导航和用户信息 | P0 |
| **Header** | 聊天窗口顶部栏 | P0 |

### 2.3 认证组件

| 组件名称 | 描述 | 依赖 | 优先级 |
|---------|------|------|--------|
| **LoginForm** | 登录表单 | Input, Button, OTPInput | P0 |
| **RegisterForm** | 注册表单 | Input, Button, OTPInput | P0 |
| **OTPInput** | 验证码输入 | Input, Button | P0 |

### 2.4 聊天组件

| 组件名称 | 描述 | 依赖 | 优先级 |
|---------|------|------|--------|
| **ChatList** | 会话列表 | ChatListItem, Avatar, Badge | P0 |
| **ChatListItem** | 单个会话项 | Avatar, Badge | P0 |
| **ChatWindow** | 聊天窗口主体 | ConversationHeader, MessageList, MessageInput | P0 |
| **ConversationHeader** | 聊天窗口头部 | Avatar, IconButton | P0 |
| **MessageList** | 消息列表 | MessageBubble, Loading | P0 |
| **MessageBubble** | 消息气泡 | Avatar | P0 |
| **MessageInput** | 消息输入框 | Input, IconButton | P0 |

### 2.5 联系人组件

| 组件名称 | 描述 | 依赖 | 优先级 |
|---------|------|------|--------|
| **ContactList** | 联系人列表 | ContactItem | P0 |
| **ContactItem** | 联系人项 | Avatar, Badge | P0 |
| **AddFriendModal** | 添加好友弹窗 | Modal, Input, Button | P1 |
| **FriendRequestList** | 好友请求列表 | ContactItem, Button | P1 |

## 3. 组件详细设计

### 3.1 Button 组件

```typescript
// Button.types.ts
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}
```

### 3.2 Input 组件

```typescript
// Input.types.ts
export interface InputProps {
  type?: 'text' | 'tel' | 'password' | 'email';
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}
```

### 3.3 Avatar 组件

```typescript
// Avatar.types.ts
export interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'away' | 'busy';
  fallback?: string;
  className?: string;
}
```

### 3.4 MessageBubble 组件

```typescript
// MessageBubble.types.ts
export interface MessageBubbleProps {
  message: {
    id: string;
    content: string;
    senderId: string;
    sentAt: Date;
    status: 'sending' | 'sent' | 'delivered' | 'read';
  };
  isSelf: boolean;
  showAvatar?: boolean;
  senderAvatar?: string;
  senderName?: string;
}
```

### 3.5 ChatListItem 组件

```typescript
// ChatListItem.types.ts
export interface ChatListItemProps {
  conversation: {
    id: string;
    name: string;
    avatar?: string;
    lastMessage?: string;
    lastMessageTime?: Date;
    unreadCount?: number;
    type: 'C2C' | 'GROUP';
  };
  isActive?: boolean;
  onClick?: () => void;
}
```

## 4. 设计令牌映射

基于 `design-tokens.json`，组件样式映射如下：

### 4.1 颜色映射

| 用途 | Token | 值 |
|-----|-------|-----|
| 主背景 | background.primary | #0a0a0f |
| 次级背景 | background.secondary | #12121a |
| 悬停背景 | background.hover | #1e1e28 |
| 主文本 | text.primary | #ffffff |
| 次级文本 | text.secondary | #a1a1aa |
| 强调色 | accent.primary | #6366f1 |
| 发送消息 | message.sent | #6366f1 |
| 接收消息 | message.received | #1a1a24 |
| 在线状态 | status.online | #22c55e |
| 离线状态 | status.offline | #71717a |

### 4.2 尺寸映射

| 用途 | Token | 值 |
|-----|-------|-----|
| 小头像 | sizes.width.avatarSm | 32px |
| 中头像 | sizes.width.avatarMd | 40px |
| 大头像 | sizes.width.avatarLg | 48px |
| 侧边栏 | sizes.width.sidebar | 72px |
| 聊天列表 | sizes.width.chatList | 320px |
| 消息最大宽度 | sizes.width.messageMax | 70% |

### 4.3 圆角映射

| 用途 | Token | 值 |
|-----|-------|-----|
| 小圆角 | borderRadius.sm | 6px |
| 中圆角 | borderRadius.md | 8px |
| 大圆角 | borderRadius.lg | 12px |
| 全圆 | borderRadius.full | 9999px |

## 5. 开发阶段规划

### Phase 1: 基础设施（第1阶段）
1. 项目初始化（Vite + React + TypeScript）
2. Tailwind CSS 配置
3. Design Tokens CSS 变量转换
4. Supabase 客户端配置
5. 基础路由配置

### Phase 2: 基础组件（第2阶段）
1. Button 组件
2. Input 组件
3. Avatar 组件
4. Loading 组件
5. Modal 组件
6. Toast 组件

### Phase 3: 认证模块（第3阶段）
1. 登录页面布局
2. LoginForm 组件
3. RegisterForm 组件
4. OTPInput 组件
5. 认证状态管理

### Phase 4: 聊天模块（第4阶段）
1. MainLayout 布局
2. Sidebar 组件
3. ChatList 组件
4. ChatWindow 组件
5. MessageBubble 组件
6. MessageInput 组件

### Phase 5: 联系人模块（第5阶段）
1. ContactList 组件
2. ContactItem 组件
3. AddFriendModal 组件
4. FriendRequestList 组件

### Phase 6: 实时通信（第6阶段）
1. Supabase Realtime 集成
2. 消息实时推送
3. 在线状态同步
4. 消息状态更新

## 6. 组件开发规范

### 6.1 文件命名
- 组件文件：PascalCase（如 `Button.tsx`）
- 类型文件：`ComponentName.types.ts`
- 样式文件：`ComponentName.module.css`（如需要）
- 导出文件：`index.ts`

### 6.2 组件结构
```tsx
// Button/Button.tsx
import { ButtonProps } from './Button.types';
import { cn } from '@/utils/cn';

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  children,
  className,
  ...props
}) => {
  return (
    <button
      className={cn(
        'base-styles',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
};
```

### 6.3 Props 设计原则
1. 提供合理的默认值
2. 支持 className 扩展
3. 使用 TypeScript 严格类型
4. 支持事件处理回调
5. 可选props使用可选链

## 7. 状态管理方案

### 7.1 全局状态 (Zustand)
```typescript
// stores/authStore.ts
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string, otp: string) => Promise<void>;
  logout: () => void;
}

// stores/chatStore.ts
interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, Message[]>;
  setActiveConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
}
```

### 7.2 本地状态 (useState/useReducer)
- 表单状态
- UI 交互状态
- 临时数据

## 8. API 集成

### 8.1 认证 API
```typescript
// services/api/auth.ts
export const authApi = {
  sendOTP: (phone: string) => Promise<void>,
  verifyOTP: (phone: string, otp: string) => Promise<AuthResponse>,
  logout: () => Promise<void>,
  getCurrentUser: () => Promise<User>,
};
```

### 8.2 消息 API
```typescript
// services/api/messages.ts
export const messagesApi = {
  getMessages: (conversationId: string, cursor?: string) => Promise<MessageList>,
  sendMessage: (conversationId: string, content: string) => Promise<Message>,
  markAsRead: (messageId: string) => Promise<void>,
};
```

### 8.3 会话 API
```typescript
// services/api/conversations.ts
export const conversationsApi = {
  getConversations: () => Promise<Conversation[]>,
  createConversation: (userId: string) => Promise<Conversation>,
  getConversation: (id: string) => Promise<Conversation>,
};
```

## 9. 实时通信集成

```typescript
// services/supabase/realtime.ts
export const setupRealtimeSubscriptions = (userId: string) => {
  // 订阅新消息
  supabase
    .channel('messages')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'messages',
    }, handleNewMessage)
    .subscribe();

  // 订阅用户状态变更
  supabase
    .channel('presence')
    .on('presence', { event: 'sync' }, handlePresenceSync)
    .subscribe();
};
```

## 10. 测试策略

### 10.1 单元测试
- 基础组件测试
- 工具函数测试
- Hooks 测试

### 10.2 集成测试
- 表单提交流程
- 消息发送流程
- 认证流程

### 10.3 E2E 测试
- 完整用户流程
- 跨浏览器兼容性
