# 消息状态机图

## 状态流转图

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

## 消息状态说明

### 状态定义

| 状态 | 描述 | 触发条件 |
|------|------|----------|
| **Sending** | 发送中 | 用户点击发送按钮，消息正在上传到服务器 |
| **Sent** | 已发送 | 服务器成功接收并存储消息 |
| **Delivered** | 已送达 | 消息成功推送到接收方的某个客户端 |
| **Read** | 已读 | 接收方阅读了这条消息 |

### 状态转换

1. **Sending → Sent**
   - 条件：消息上传成功
   - 说明：服务器确认接收并存储消息

2. **Sent → Delivered**
   - 条件：消息推送成功
   - 说明：消息已到达接收方客户端

3. **Delivered → Read**
   - 条件：接收方阅读消息
   - 说明：接收方打开并查看了消息

4. **失败回退（重试机制）**
   - **Sending → Sending**：上传失败，自动重试
   - **Delivered → Sent**：推送失败，尝试重新推送

### 状态流转图

```
用户点击发送
    ↓
  [Sending] → 上传成功 → [Sent] → 推送成功 → [Delivered] → 阅读 → [Read]
       ↑                    ↑                    ↑
     重试                  重试                 (结束)
```

### 状态意义

- **Sending**：临时状态，表示消息正在传输过程中
- **Sent**：确认消息已安全存储在服务器
- **Delivered**：确认消息已到达接收方
- **Read**：确认接收方已查看消息

这种状态机设计支持：
- 消息发送进度追踪
- 失败重试机制
- 已读回执功能
- 实时状态更新
