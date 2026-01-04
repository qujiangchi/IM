import { Message } from '@/types'

/**
 * 生成唯一消息ID
 */
const generateMessageId = (): string => {
  const timestamp = Date.now()
  const randomPart = Math.random().toString(36).slice(2, 11) // 使用slice更现代，生成8位随机字符串
  return `msg-${timestamp}-${randomPart}`
}

/**
 * 生成当前时间的ISO字符串
 */
const generateCurrentTimestamp = (): string => {
  return new Date().toISOString()
}

/**
 * 构造新消息对象
 * @param content 消息内容
 * @param sender_id 发送者ID
 * @param conversation_id 会话ID
 * @param status 消息状态，默认sending
 * @returns 构造好的消息对象
 */
export const constructMessage = (
  content: string,
  sender_id: string,
  conversation_id: string,
  status: Message['status'] = 'sending'
): Message => {
  return {
    id: generateMessageId(),
    content,
    sender_id,
    conversation_id,
    sent_at: generateCurrentTimestamp(),
    status
  }
}