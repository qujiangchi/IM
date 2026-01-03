# 实时聊天IM系统技术文档

## 系统架构

### 1. 前后端分离架构
- **前端**：单页应用（SPA）
- **后端**：RESTful API + WebSocket服务
- **数据库**：MongoDB

### 2. 技术栈

#### 后端
- **语言**：Node.js
- **框架**：Express.js
- **实时通信**：Socket.io
- **数据库**：MongoDB + Mongoose
- **认证**：JWT（JSON Web Tokens）

#### 前端
- **框架**：React 18
- **语言**：TypeScript
- **构建工具**：Vite
- **状态管理**：React Context API
- **样式**：Tailwind CSS
- **实时通信**：Socket.io-client

## 系统功能

### 1. 用户管理
- 用户注册
- 用户登录
- 用户信息管理

### 2. 聊天功能
- 单聊
- 群聊
- 消息历史记录
- 实时消息推送

### 3. 其他功能
- 在线状态显示
- 消息已读状态
- 消息发送状态

## 数据库设计

### 1. User 集合
```typescript
{
  _id: ObjectId;
  username: string;
  password: string; // 加密存储
  email: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away';
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. Message 集合
```typescript
{
  _id: ObjectId;
  senderId: ObjectId;
  receiverId: ObjectId; // 单聊时为用户ID，群聊时为群ID
  type: 'single' | 'group';
  content: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: Date;
  updatedAt: Date;
}
```

### 3. Group 集合
```typescript
{
  _id: ObjectId;
  name: string;
  members: ObjectId[];
  creatorId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

## API设计

### 1. 用户相关API
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/users` - 获取用户列表
- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户信息

### 2. 消息相关API
- `GET /api/messages/:userId` - 获取与指定用户的聊天记录
- `GET /api/messages/group/:groupId` - 获取群聊消息记录
- `POST /api/messages` - 发送消息

### 3. 群聊相关API
- `POST /api/groups` - 创建群聊
- `GET /api/groups` - 获取群聊列表
- `GET /api/groups/:id` - 获取群聊详情
- `PUT /api/groups/:id` - 更新群聊信息
- `POST /api/groups/:id/members` - 添加群成员

## WebSocket事件设计

### 1. 连接事件
- `connection` - 客户端连接
- `disconnect` - 客户端断开连接

### 2. 消息事件
- `sendMessage` - 发送消息
- `newMessage` - 接收新消息
- `messageRead` - 消息已读

### 3. 用户状态事件
- `userOnline` - 用户上线
- `userOffline` - 用户下线
- `updateStatus` - 更新用户状态

## 项目结构

```
├── backend/              # 后端代码
│   ├── src/             # 源代码
│   │   ├── controllers/ # 控制器
│   │   ├── models/      # 数据模型
│   │   ├── routes/      # 路由
│   │   ├── services/    # 业务逻辑
│   │   ├── socket/      # WebSocket处理
│   │   ├── utils/       # 工具函数
│   │   └── app.ts       # 应用入口
│   ├── package.json
│   └── tsconfig.json
├── frontend/             # 前端代码
│   ├── src/             # 源代码
│   │   ├── components/  # 组件
│   │   ├── contexts/    # 上下文
│   │   ├── hooks/       # 自定义hooks
│   │   ├── pages/       # 页面
│   │   ├── services/    # API服务
│   │   ├── types/       # TypeScript类型定义
│   │   ├── utils/       # 工具函数
│   │   ├── App.tsx      # 应用入口
│   │   ├── main.tsx     # 渲染入口
│   │   └── index.css    # 全局样式
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── README.md            # 项目说明文档
```