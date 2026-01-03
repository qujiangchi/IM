# 领域实体关系图

## ER 图

```mermaid
erDiagram
    User ||--o{ Member : participates_in
    Conversation ||--o{ Member : has
    Conversation ||--o{ Message : contains
    User ||--o{ Message : sends
    
    User {
        string id PK
        string phone
        string nickname
        string avatar
        string status
        timestamp createdAt
    }
    
    Conversation {
        string id PK
        string name
        string avatar
        string type
        string creatorId
        timestamp createdAt
    }
    
    Member {
        string id PK
        string conversationId FK
        string userId FK
        string role
        timestamp joinedAt
    }
    
    Message {
        string id PK
        string conversationId FK
        string senderId FK
        string type
        string content
        string status
        timestamp createdAt
    }
```

## 实体关系说明

### 核心实体
- **User（用户）**: 系统的核心参与者，包含用户的基本信息
- **Conversation（会话）**: 聊天会话实体，支持单聊和群聊
- **Member（成员）**: 连接用户和会话的关联实体，实现多对多关系
- **Message（消息）**: 聊天消息实体

### 关系说明
- **User 与 Member**: 一对多关系（一个用户可以加入多个会话）
- **Conversation 与 Member**: 一对多关系（一个会话可以有多个成员）
- **User 与 Message**: 一对多关系（一个用户可以发送多条消息）
- **Conversation 与 Message**: 一对多关系（一个会话可以包含多条消息）
