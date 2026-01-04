-- =============================================
-- 修复 conversation_members 表的 RLS 策略
-- 解决无限递归问题
-- =============================================

-- 1. 删除有问题的策略
DROP POLICY IF EXISTS "用户可以查看自己参与的会话成员" ON public.conversation_members;
DROP POLICY IF EXISTS "用户可以添加会话成员" ON public.conversation_members;
DROP POLICY IF EXISTS "用户可以查看自己的成员记录" ON public.conversation_members;
DROP POLICY IF EXISTS "用户可以查看同会话的其他成员" ON public.conversation_members;

-- 2. 创建获取用户会话ID的函数（SECURITY DEFINER 避免递归）
CREATE OR REPLACE FUNCTION get_my_conversation_ids()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT conversation_id FROM public.conversation_members WHERE user_id = auth.uid();
$$;

-- 3. 创建 SELECT 策略 - 用户可以查看自己参与的会话的所有成员
CREATE POLICY "用户可以查看自己参与会话的成员" ON public.conversation_members
  FOR SELECT USING (
    conversation_id IN (SELECT get_my_conversation_ids())
  );

-- 4. 创建 INSERT 策略
CREATE POLICY "用户可以添加会话成员" ON public.conversation_members
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
  );

-- =============================================
-- 同时修复 conversations 表的策略（避免递归）
-- =============================================

DROP POLICY IF EXISTS "用户可以查看自己参与的会话" ON public.conversations;

-- 用户可以查看自己参与的会话
CREATE POLICY "用户可以查看自己参与的会话" ON public.conversations
  FOR SELECT USING (
    id IN (SELECT get_my_conversation_ids())
    OR creator_id = auth.uid()
  );
