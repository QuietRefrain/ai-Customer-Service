'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { Sidebar } from '@/components/sidebar'
import { ChatMessages } from '@/components/chat-messages'
import { ChatInput } from '@/components/chat-input'
import { KnowledgePanel } from '@/components/knowledge-panel'
import { Button } from '@/components/ui/button'
import { Menu, PanelLeftClose } from 'lucide-react'

export default function HomePage() {
  const { sidebarOpen, setSidebarOpen, activeView, fetchKnowledgeEntries, seedKnowledgeBase } = useAppStore()

  useEffect(() => {
    const init = async () => {
      await fetchKnowledgeEntries()
      const entries = useAppStore.getState().knowledgeEntries
      if (entries.length === 0) {
        await seedKnowledgeBase()
      }
    }
    init()
  }, [fetchKnowledgeEntries, seedKnowledgeBase])

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex items-center gap-3 border-b px-3 py-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
          <div className="flex-1">
            <h2 className="text-sm font-medium">
              {activeView === 'chat' ? '智能对话' : '知识库管理'}
            </h2>
          </div>
          {activeView === 'chat' && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>AI 在线</span>
            </div>
          )}
        </header>

        {/* Content Area */}
        {activeView === 'chat' ? (
          <>
            <ChatMessages />
            <ChatInput />
          </>
        ) : (
          <KnowledgePanel />
        )}
      </div>
    </div>
  )
}
