# TRAE Chat Domain Model

## 1. Ubiquitous Language (统一语言)

This table defines the official terminology for the Nexus Chat project. All communication, code, and documentation must adhere to these definitions.

| Term | Definition |
| :--- | :--- |
| **User** | The authenticated entity within the system. The primary actor. |
| **Conversation** | A logical container for messages. Can be a 1-on-1 chat (C2C) or a group chat. |
| **Message** | The smallest unit of communication sent by a User within a Conversation. |
| **Member** | The relationship entity that links a User to a Conversation, defining their participation. |

## 2. Core Domain Objects (核心领域对象)

### User
- **Description**: Represents an authenticated user in the system.
- **Key Attributes**:
  - `id` (UUID, PK): Unique identifier from Supabase Auth.
  - `username` (string, Unique): Display name.
  - `avatar_url` (string): URL for the user's profile picture.
  - `status` (enum: `online`, `offline`): User's presence status.

### Conversation
- **Description**: A logical container for a sequence of messages.
- **Key Attributes**:
  - `id` (UUID, PK): Unique identifier for the conversation.
  - `type` (enum: `C2C`, `GROUP`): Type of the conversation.
  - `name` (string, nullable): Name of the conversation, used for groups.
  - `creator_id` (UUID, FK): The ID of the user who created the conversation.

### Message
- **Description**: The smallest unit of communication.
- **Key Attributes**:
  - `id` (UUID, PK): Unique identifier for the message.
  - `content` (text): The textual content of the message.
  - `sender_id` (UUID, FK): The ID of the user who sent the message.
  - `conversation_id` (UUID, FK): The ID of the conversation this message belongs to.
  - `sent_at` (timestamp): The precise time the message was sent.
  - `status` (enum: `sent`, `delivered`, `read`): The delivery status of the message.

### Member
- **Description**: Represents the membership of a User in a Conversation.
- **Key Attributes**:
  - `user_id` (UUID, PK, FK): The ID of the user.
  - `conversation_id` (UUID, PK, FK): The ID of the conversation.
  - `role` (enum: `member`, `admin`): The role of the user within the conversation.

## 3. Entity-Relationship Diagram (实体关系图)

```mermaid
erDiagram
    USER {
        uuid id PK "用户ID (来自Supabase Auth)"
        string username "用户名 (唯一)"
        string avatar_url "头像链接"
        string status "在线状态 (online/offline)"
    }
    CONVERSATION {
        uuid id PK "会话ID"
        string type "会话类型 (C2C, GROUP)"
        string name "会话名称 (群聊使用)"
        uuid creator_id FK "创建者ID"
    }
    MESSAGE {
        uuid id PK "消息ID"
        text content "消息内容"
        uuid sender_id FK "发送者ID"
        uuid conversation_id FK "所属会话ID"
        timestamp sent_at "发送时间"
        string status "消息状态 (sent, delivered, read)"
    }
    MEMBER {
        uuid user_id PK,FK "用户ID"
        uuid conversation_id PK,FK "会话ID"
        string role "成员角色 (member, admin)"
    }

    USER ||--|{ MEMBER : "is a"
    CONVERSATION ||--|{ MEMBER : "has"
    USER ||--|{ MESSAGE : "sends"
    CONVERSATION ||--|{ MESSAGE : "contains"
```

## 4. Message State Machine (消息状态机)

```mermaid
stateDiagram-v2
    [*] --> Sending : 用户点击发送
    Sending --> Sent : 上传成功
    Sent --> Delivered : 推送成功
    Delivered --> Read : 接收方阅读
    Sent --> Sending : 上传失败/重试
    Delivered --> Sent : 推送失败/重试
    Read --> [*]
    
    note right of Sending
        客户端点击发送
        消息正在上传到服务器
    end note
    
    note right of Sent
        服务器已成功接收并存储
        发送方显示"发送成功"
    end note
    
    note right of Delivered
        消息已推送到接收方
        发送方显示"已送达"
    end note
    
    note right of Read
        接收方已阅读消息
        发送方显示"已读"
    end note
```

## 5. Core Business Constraints (核心业务约束)

- A user cannot send a message to a conversation they are not a member of.
- Once a message is sent, its content cannot be directly modified. It can only be withdrawn, which is a state change.
- A C2C (1-on-1) conversation must always have exactly two members.
- A message's `sender_id` must be a valid user who is a member of the `conversation_id`.