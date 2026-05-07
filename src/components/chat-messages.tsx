'use client'

import { useEffect, useRef } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bot, User, BookOpen, Sparkles, Cpu, Database, Shield } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useAppStore } from '@/lib/store'
import ReactMarkdown from 'react-markdown'
import Image from 'next/image'

export function ChatMessages() {
  const { messages, isSending, lastSources, currentConversationId } = useAppStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Welcome screen when no conversation is selected
  if (!currentConversationId) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 overflow-y-auto">
        <div className="text-center max-w-lg w-full">
          {/* Hero Image */}
          <div className="relative mx-auto mb-6 h-32 w-full max-w-sm overflow-hidden rounded-2xl">
            <Image
              src="/hero-bg.png"
              alt="AI Knowledge Base"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-lg">
                <Bot className="h-7 w-7 text-primary-foreground" />
              </div>
            </div>
          </div>

          <h2 className="mb-1 text-2xl font-bold tracking-tight">智能客服助手</h2>
          <p className="mb-1 text-sm font-medium text-primary">RAG Knowledge Base Agent</p>
          <p className="mb-6 text-sm text-muted-foreground">
            基于检索增强生成技术，从企业知识库中检索相关信息并生成精准回答
          </p>

          {/* Feature highlights */}
          <div className="mb-6 grid grid-cols-3 gap-2">
            {[
              { icon: Database, label: '知识检索' },
              { icon: Cpu, label: '智能推理' },
              { icon: Shield, label: '来源可溯' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-1 rounded-lg bg-muted/50 p-2.5">
                <item.icon className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Quick questions */}
          <p className="mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">试试这些问题</p>
          <div className="grid grid-cols-2 gap-2 text-left">
            {[
              { icon: Sparkles, text: '星辰云平台有哪些功能？' },
              { icon: BookOpen, text: '如何申请退款？' },
              { icon: Cpu, text: '云平台故障如何排查？' },
              { icon: Shield, text: '数据隐私如何保障？' },
            ].map((item, i) => (
              <button
                key={i}
                className="group flex items-center gap-2 rounded-xl border bg-card p-3 text-sm text-card-foreground hover:bg-accent hover:border-primary/30 transition-all duration-200 shadow-sm"
                onClick={() => {
                  const store = useAppStore.getState()
                  store.createConversation().then(() => {
                    setTimeout(() => store.sendMessage(item.text), 100)
                  })
                }}
              >
                <item.icon className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="line-clamp-1 text-xs">{item.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto p-4 md:p-6">
      <div className="mx-auto max-w-3xl space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <Avatar className="h-8 w-8 shrink-0 mt-0.5">
              <AvatarFallback className={message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted border'}>
                {message.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </AvatarFallback>
            </Avatar>
            <div className={`max-w-[80%] space-y-1 ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground ml-auto rounded-tr-md'
                    : 'bg-muted rounded-tl-md'
                }`}
              >
                {message.role === 'assistant' ? (
                  <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-headings:my-2">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isSending && (
          <div className="flex gap-3">
            <Avatar className="h-8 w-8 shrink-0 mt-0.5">
              <AvatarFallback className="bg-muted border">
                <Bot className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div className="rounded-2xl rounded-tl-md bg-muted px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:0ms]" />
                <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:150ms]" />
                <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:300ms]" />
                <span className="ml-1 text-xs text-muted-foreground">正在检索知识库...</span>
              </div>
            </div>
          </div>
        )}

        {/* Sources indicator */}
        {!isSending && lastSources.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground pl-11">
            <BookOpen className="h-3.5 w-3.5" />
            <span>参考来源：</span>
            {lastSources.map((source) => (
              <Badge key={source.id} variant="secondary" className="text-xs font-normal">
                {source.title}
              </Badge>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}
