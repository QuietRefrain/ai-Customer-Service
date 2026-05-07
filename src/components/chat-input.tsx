'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { SendHorizontal, Square } from 'lucide-react'
import { useAppStore } from '@/lib/store'

export function ChatInput() {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { sendMessage, isSending, currentConversationId, createConversation } = useAppStore()

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'
    }
  }, [input])

  const handleSubmit = async () => {
    if (!input.trim() || isSending) return

    let convId = currentConversationId
    if (!convId) {
      const conversation = await createConversation()
      convId = conversation.id
    }

    const message = input.trim()
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    // Need to set the conversation ID first if we just created one
    if (!currentConversationId && convId) {
      useAppStore.setState({ currentConversationId: convId })
    }

    await sendMessage(message)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="border-t bg-background p-4">
      <div className="mx-auto max-w-3xl">
        <div className="relative flex items-end gap-2 rounded-xl border bg-background p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入您的问题，例如：如何申请退款？"
            className="min-h-[44px] max-h-[160px] flex-1 resize-none border-0 bg-transparent p-2 text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
            rows={1}
            disabled={isSending}
          />
          <Button
            onClick={handleSubmit}
            disabled={!input.trim() || isSending}
            size="icon"
            className="h-9 w-9 shrink-0 rounded-lg"
          >
            {isSending ? (
              <Square className="h-4 w-4" />
            ) : (
              <SendHorizontal className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          基于 AI 的智能客服，回答内容来源于知识库，仅供参考
        </p>
      </div>
    </div>
  )
}
