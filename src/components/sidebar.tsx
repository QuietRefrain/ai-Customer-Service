'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageSquare, Trash2, Bot, BookOpen, Plus, X } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

export function Sidebar() {
  const {
    conversations,
    currentConversationId,
    sidebarOpen,
    fetchConversations,
    fetchMessages,
    createConversation,
    deleteConversation,
    setActiveView,
    activeView,
    setSidebarOpen,
  } = useAppStore()

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  const handleNewChat = async () => {
    await createConversation()
    setActiveView('chat')
  }

  const handleSelectConversation = async (id: string) => {
    await fetchMessages(id)
    setActiveView('chat')
    // On mobile, close sidebar after selection
    if (window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id)
  }

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-background transition-transform duration-300 md:relative md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo / Header */}
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Bot className="h-4.5 w-4.5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight">智能客服 Agent</h1>
              <p className="text-[10px] text-muted-foreground">RAG Knowledge Base</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <Button onClick={handleNewChat} className="w-full justify-start gap-2" size="sm">
            <Plus className="h-4 w-4" />
            新建对话
          </Button>
        </div>

        {/* View Switcher */}
        <div className="flex gap-1 px-3 pb-2">
          <Button
            variant={activeView === 'chat' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 text-xs h-8"
            onClick={() => setActiveView('chat')}
          >
            <MessageSquare className="mr-1 h-3.5 w-3.5" />
            对话
          </Button>
          <Button
            variant={activeView === 'knowledge' ? 'secondary' : 'ghost'}
            size="sm"
            className="flex-1 text-xs h-8"
            onClick={() => setActiveView('knowledge')}
          >
            <BookOpen className="mr-1 h-3.5 w-3.5" />
            知识库
          </Button>
        </div>

        {/* Conversation List */}
        <ScrollArea className="flex-1 px-3">
          <div className="space-y-0.5 pb-4">
            {conversations.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                暂无对话
              </p>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={cn(
                    'group flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors',
                    currentConversationId === conv.id
                      ? 'bg-accent text-accent-foreground font-medium'
                      : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => handleSelectConversation(conv.id)}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span className="flex-1 truncate text-xs">{conv.title}</span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>删除对话</AlertDialogTitle>
                        <AlertDialogDescription>
                          确定要删除「{conv.title}」吗？此操作不可撤销。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteConversation(conv.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          删除
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-3">
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
            <Bot className="h-3 w-3" />
            <span>Powered by Z.ai · RAG Agent</span>
          </div>
        </div>
      </div>
    </>
  )
}
