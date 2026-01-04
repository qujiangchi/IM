import { describe, it, expect } from 'vitest'
import { constructMessage } from './messageConstructor'

describe('messageConstructor', () => {
  const mockUserId = 'user-123'
  const mockConversationId = 'conv-456'

  describe('constructMessage', () => {
    it('should create a message with correct structure', () => {
      const content = 'Hello, world!'
      const message = constructMessage(content, mockUserId, mockConversationId)

      expect(message).toBeDefined()
      expect(message.content).toBe(content)
      expect(message.sender_id).toBe(mockUserId)
      expect(message.conversation_id).toBe(mockConversationId)
      expect(message.status).toBe('sending')
      expect(typeof message.id).toBe('string')
      expect(message.id.length).toBeGreaterThan(0)
      expect(typeof message.sent_at).toBe('string')
      expect(new Date(message.sent_at)).toBeInstanceOf(Date)
    })

    it('should create unique IDs for different messages', () => {
      const message1 = constructMessage('Message 1', mockUserId, mockConversationId)
      const message2 = constructMessage('Message 2', mockUserId, mockConversationId)

      expect(message1.id).not.toBe(message2.id)
    })

    it('should handle empty content correctly', () => {
      const message = constructMessage('', mockUserId, mockConversationId)
      expect(message.content).toBe('')
    })

    it('should set default status to sending', () => {
      const message = constructMessage('Test', mockUserId, mockConversationId)
      expect(message.status).toBe('sending')
    })

    it('should accept custom status when provided', () => {
      const message = constructMessage('Test', mockUserId, mockConversationId, 'sent')
      expect(message.status).toBe('sent')
    })
  })
})