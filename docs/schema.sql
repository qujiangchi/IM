-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT,
    type TEXT NOT NULL CHECK (type IN ('private', 'group')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create members table (join table for users and conversations)
CREATE TABLE IF NOT EXISTS members (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('admin', 'member')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, conversation_id)
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for messages query performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id_created_at ON messages(conversation_id, created_at);

-- Enable Row Level Security (RLS) for all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create RLS policies

-- Users can only access their own user data
CREATE POLICY "Users can only access their own data" ON users
    FOR ALL
    USING (id = auth.uid());

-- Users can only access conversations they are members of
CREATE POLICY "Users can only access conversations they are members of" ON conversations
    FOR ALL
    USING (id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid()));

-- Users can only access their own memberships
CREATE POLICY "Users can only access their own memberships" ON members
    FOR ALL
    USING (user_id = auth.uid());

-- Users can only access messages in conversations they are members of
CREATE POLICY "Users can only access messages in their conversations" ON messages
    FOR ALL
    USING (conversation_id IN (SELECT conversation_id FROM members WHERE user_id = auth.uid()));
