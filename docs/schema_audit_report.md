# TRAE Chat 数据库 Schema 审计报告

## 总体评价

该 Schema 设计总体上结构清晰，符合 Supabase/PostgreSQL 最佳实践，实现了核心聊天功能所需的数据模型。设计遵循了命名规范，正确使用了 UUID 作为主键，并启用了行级安全 (RLS)。然而，在安全策略的细粒度控制、性能优化、数据完整性约束以及未来功能扩展性方面仍有改进空间。

## 发现的问题与建议

### 1. 安全漏洞 (Security Vulnerabilities)

#### 1.1 RLS 策略权限过于宽松

**问题**：所有表的 RLS 策略均使用 `FOR ALL` 操作类型，这意味着用户对其可访问的数据拥有完全的增删改查权限。这可能导致以下安全问题：
- 普通成员可以添加或删除群聊成员
- 普通成员可以修改或删除对话信息
- 普通成员可以删除其他用户发送的消息

**风险**：权限控制不当可能导致数据被意外或恶意修改，破坏聊天应用的核心功能和用户体验。

**建议**：为不同表和操作类型创建更细粒度的 RLS 策略：

```sql
-- 为 conversations 表创建更细粒度的策略
CREATE POLICY "Users can view conversations they are members of" ON conversations
    FOR SELECT
    USING (id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid()));

CREATE POLICY "Users can create conversations" ON conversations
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Only admins can update or delete conversations" ON conversations
    FOR UPDATE TO DELETE
    USING (id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid() AND role = 'admin'));

-- 为 members 表创建更细粒度的策略
CREATE POLICY "Users can view members of conversations they are in" ON members
    FOR SELECT
    USING (conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid()));

CREATE POLICY "Only admins can add or remove members" ON members
    FOR INSERT TO DELETE
    USING (conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid() AND role = 'admin'));

-- 为 messages 表创建更细粒度的策略
CREATE POLICY "Users can view messages in conversations they are in" ON messages
    FOR SELECT
    USING (conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid()));

CREATE POLICY "Users can send messages in conversations they are in" ON messages
    FOR INSERT
    WITH CHECK (conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid()) AND user_id = auth.uid());

CREATE POLICY "Users can only delete their own messages" ON messages
    FOR DELETE
    USING (user_id = auth.uid());

CREATE POLICY "Users can only update their own messages" ON messages
    FOR UPDATE
    USING (user_id = auth.uid());

-- 删除原有的 FOR ALL 策略
DROP POLICY IF EXISTS "Users can only access their own memberships" ON members;
DROP POLICY IF EXISTS "Users can only access conversations they are members of" ON conversations;
DROP POLICY IF EXISTS "Users can only access messages in their conversations" ON messages;
```

#### 1.2 缺少对管理员权限的明确控制

**问题**：虽然 `members` 表中有 `role` 字段，但 RLS 策略中并未充分利用该字段来区分管理员和普通成员的权限。

**风险**：普通成员可能执行只有管理员才能执行的操作，如修改群聊信息或管理成员。

**建议**：在 RLS 策略中明确区分管理员和普通成员的权限，如上述 SQL 示例所示。

### 2. 性能瓶颈 (Performance Bottlenecks)

#### 2.1 缺少关键索引

**问题**：当前设计仅在 `messages` 表上创建了 `(conversation_id, created_at)` 复合索引。缺少以下可能有用的索引：
- `members` 表上的 `(conversation_id, user_id)` 索引（虽然已有主键 `(user_id, conversation_id)`，但顺序相反）
- `messages` 表上的 `(user_id, created_at)` 索引，用于按用户查询消息历史

**风险**：随着数据量增长，某些查询可能会变得缓慢，影响用户体验。

**建议**：添加以下索引：

```sql
-- 为 members 表添加按 conversation_id 查询的索引
CREATE INDEX IF NOT EXISTS idx_members_conversation_id ON members(conversation_id);

-- 为 messages 表添加按 user_id 和 created_at 查询的索引
CREATE INDEX IF NOT EXISTS idx_messages_user_id_created_at ON messages(user_id, created_at);
```

#### 2.2 未考虑大容量表的分区设计

**问题**：`messages` 表是典型的大容量表，随着时间推移，数据量会快速增长，但当前设计未考虑分区策略。

**风险**：单表数据量过大可能导致查询性能下降，备份和维护变得困难。

**建议**：考虑为 `messages` 表实现按时间分区（例如按月份），这对于聊天应用来说是自然的分区键：

```sql
-- 示例：按月份分区的 messages 表设计（PostgreSQL 10+）
-- 注意：实际实现需要根据具体需求调整分区策略和范围

-- 创建分区父表
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
) PARTITION BY RANGE (created_at);

-- 创建分区索引
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id_created_at ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_user_id_created_at ON messages(user_id, created_at);

-- 可以使用 PostgreSQL 的自动分区功能或定期手动创建分区
```

### 3. 设计规范与数据完整性 (Design & Integrity)

#### 3.1 缺少关键的 CHECK 约束

**问题**：当前设计缺少一些逻辑上应该存在的 CHECK 约束：
- 私聊对话（type = 'private'）的 `name` 字段应为 NULL
- 群聊对话（type = 'group'）的 `name` 字段应为 NOT NULL

**风险**：可能导致数据不一致，例如私聊对话有名称，或群聊对话没有名称。

**建议**：添加以下 CHECK 约束：

```sql
ALTER TABLE conversations ADD CONSTRAINT chk_conversation_name CHECK (
    (type = 'private' AND name IS NULL) OR 
    (type = 'group' AND name IS NOT NULL)
);
```

#### 3.2 缺少对话成员数量的约束

**问题**：当前设计没有约束私聊对话的成员数量，理论上私聊对话可以有多个成员。

**风险**：可能导致数据逻辑错误，私聊对话变成群聊。

**建议**：添加一个触发器或 CHECK 约束来确保私聊对话只有两个成员：

```sql
-- 创建触发器函数
CREATE OR REPLACE FUNCTION check_private_conversation_members()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- 检查插入前的成员数量
        IF EXISTS (
            SELECT 1 FROM conversations c
            JOIN members m ON c.id = m.conversation_id
            WHERE c.id = NEW.conversation_id AND c.type = 'private'
            GROUP BY c.id
            HAVING COUNT(*) >= 2
        ) THEN
            RAISE EXCEPTION 'Private conversation can only have 2 members';
        END IF;
    ELSIF TG_OP = 'UPDATE' THEN
        -- 不允许将群聊改为私聊，如果成员数量超过2
        IF NEW.type = 'private' THEN
            IF EXISTS (
                SELECT 1 FROM members m
                WHERE m.conversation_id = NEW.id
                GROUP BY m.conversation_id
                HAVING COUNT(*) > 2
            ) THEN
                RAISE EXCEPTION 'Cannot change to private conversation with more than 2 members';
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器
CREATE TRIGGER trg_check_private_conversation_members
BEFORE INSERT ON members
FOR EACH ROW
EXECUTE FUNCTION check_private_conversation_members();

CREATE TRIGGER trg_check_conversation_type_change
BEFORE UPDATE ON conversations
FOR EACH ROW
WHEN (OLD.type IS DISTINCT FROM NEW.type)
EXECUTE FUNCTION check_private_conversation_members();
```

### 4. 可扩展性 (Scalability & Extensibility)

#### 4.1 缺少对新功能的支持设计

**问题**：当前设计没有考虑未来可能添加的常见聊天功能，如：
- 消息已读状态
- @提及功能
- 消息回复
- 消息附件

**风险**：添加这些功能时可能需要对现有表结构进行重大修改，影响系统的稳定性和可用性。

**建议**：为这些功能设计可扩展的表结构，尽量减少对现有结构的侵入性：

```sql
-- 1. 消息已读状态
CREATE TABLE IF NOT EXISTS message_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(message_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_message_reads_message_id ON message_reads(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reads_user_id ON message_reads(user_id);

-- 2. @提及功能
CREATE TABLE IF NOT EXISTS message_mentions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_message_mentions_message_id ON message_mentions(message_id);
CREATE INDEX IF NOT EXISTS idx_message_mentions_user_id ON message_mentions(user_id);

-- 3. 消息回复功能
ALTER TABLE messages ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES messages(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_messages_parent_id ON messages(parent_id);

-- 4. 消息附件支持
CREATE TABLE IF NOT EXISTS message_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    file_type TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_message_attachments_message_id ON message_attachments(message_id);

-- 为新表启用 RLS
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_mentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_attachments ENABLE ROW LEVEL SECURITY;

-- 为新表创建 RLS 策略
CREATE POLICY "Users can access message reads in their conversations" ON message_reads
    FOR ALL
    USING (message_id IN (SELECT id FROM messages WHERE conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid())));

CREATE POLICY "Users can access message mentions in their conversations" ON message_mentions
    FOR ALL
    USING (message_id IN (SELECT id FROM messages WHERE conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid())));

CREATE POLICY "Users can access message attachments in their conversations" ON message_attachments
    FOR ALL
    USING (message_id IN (SELECT id FROM messages WHERE conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid())));
```

#### 4.2 未考虑消息内容的多样性

**问题**：当前 `messages.content` 字段为 TEXT 类型，适合存储纯文本消息，但不适合存储富媒体消息或结构化消息。

**风险**：随着应用功能扩展，可能需要存储各种类型的消息内容，纯 TEXT 类型可能不够灵活。

**建议**：考虑将消息内容设计为更灵活的结构，例如使用 JSONB 类型来支持多种消息格式：

```sql
-- 示例：使用 JSONB 存储消息内容
ALTER TABLE messages ADD COLUMN IF NOT EXISTS content_type TEXT NOT NULL DEFAULT 'text';
ALTER TABLE messages ALTER COLUMN content TYPE JSONB USING content::JSONB;
```

## 总结

该 Schema 设计为 Nexus Chat 应用提供了良好的基础，但在安全策略、性能优化、数据完整性和可扩展性方面仍有改进空间。通过实施上述建议，可以显著提高系统的安全性、性能和可扩展性，为未来功能扩展打下坚实的基础。

建议在实际部署前，对修改后的 Schema 进行全面的测试，包括性能测试、安全测试和功能测试，以确保其满足应用的需求和预期。