import { create } from 'zustand'

export interface KnowledgeEntry {
  id: string
  title: string
  content: string
  category: string
  tags: string
  createdAt: string
  updatedAt: string
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messageCount: number
}

export interface Message {
  id: string
  conversationId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: string
}

interface ChatSource {
  id: string
  title: string
  category: string
}

interface AppState {
  // Conversations
  conversations: Conversation[]
  currentConversationId: string | null
  messages: Message[]
  
  // Knowledge
  knowledgeEntries: KnowledgeEntry[]
  
  // UI State
  isLoading: boolean
  isSending: boolean
  sidebarOpen: boolean
  knowledgeDialogOpen: boolean
  activeView: 'chat' | 'knowledge'
  
  // Chat sources (for showing which knowledge entries were used)
  lastSources: ChatSource[]
  
  // Actions
  setConversations: (conversations: Conversation[]) => void
  setCurrentConversationId: (id: string | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  setKnowledgeEntries: (entries: KnowledgeEntry[]) => void
  setIsLoading: (loading: boolean) => void
  setIsSending: (sending: boolean) => void
  setSidebarOpen: (open: boolean) => void
  setKnowledgeDialogOpen: (open: boolean) => void
  setActiveView: (view: 'chat' | 'knowledge') => void
  setLastSources: (sources: ChatSource[]) => void
  
  // Fetch actions
  fetchConversations: () => Promise<void>
  fetchMessages: (conversationId: string) => Promise<void>
  fetchKnowledgeEntries: () => Promise<void>
  createConversation: (title?: string) => Promise<Conversation>
  deleteConversation: (id: string) => Promise<void>
  sendMessage: (content: string) => Promise<void>
  addKnowledgeEntry: (entry: { title: string; content: string; category: string; tags: string }) => Promise<void>
  deleteKnowledgeEntry: (id: string) => Promise<void>
  seedKnowledgeBase: () => Promise<void>
}

export const useAppStore = create<AppState>((set, get) => ({
  conversations: [],
  currentConversationId: null,
  messages: [],
  knowledgeEntries: [],
  isLoading: false,
  isSending: false,
  sidebarOpen: true,
  knowledgeDialogOpen: false,
  activeView: 'chat',
  lastSources: [],
  
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversationId: (id) => set({ currentConversationId: id }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setKnowledgeEntries: (entries) => set({ knowledgeEntries: entries }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setIsSending: (sending) => set({ isSending: sending }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setKnowledgeDialogOpen: (open) => set({ knowledgeDialogOpen: open }),
  setActiveView: (view) => set({ activeView: view }),
  setLastSources: (sources) => set({ lastSources: sources }),
  
  fetchConversations: async () => {
    try {
      const res = await fetch('/api/conversations')
      const json = await res.json()
      set({ conversations: json.data || [] })
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    }
  },
  
  fetchMessages: async (conversationId) => {
    set({ isLoading: true })
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`)
      const json = await res.json()
      set({ messages: json.data || [], currentConversationId: conversationId, isLoading: false })
    } catch (error) {
      console.error('Failed to fetch messages:', error)
      set({ isLoading: false })
    }
  },
  
  fetchKnowledgeEntries: async () => {
    try {
      const res = await fetch('/api/knowledge')
      const json = await res.json()
      set({ knowledgeEntries: json.data || [] })
    } catch (error) {
      console.error('Failed to fetch knowledge entries:', error)
    }
  },
  
  createConversation: async (title) => {
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || '新对话' }),
      })
      const json = await res.json()
      const conversation = json.data
      set((state) => ({
        conversations: [conversation, ...state.conversations],
        currentConversationId: conversation.id,
        messages: [],
        lastSources: [],
      }))
      return conversation
    } catch (error) {
      console.error('Failed to create conversation:', error)
      throw error
    }
  },
  
  deleteConversation: async (id) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' })
      set((state) => {
        const newConversations = state.conversations.filter((c) => c.id !== id)
        const newCurrentId = state.currentConversationId === id ? null : state.currentConversationId
        return {
          conversations: newConversations,
          currentConversationId: newCurrentId,
          messages: newCurrentId === null ? [] : state.messages,
        }
      })
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    }
  },
  
  sendMessage: async (content) => {
    const { currentConversationId } = get()
    if (!currentConversationId) return
    
    // Add optimistic user message
    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      conversationId: currentConversationId,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    }
    set((state) => ({ messages: [...state.messages, tempUserMsg], isSending: true, lastSources: [] }))
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content, conversationId: currentConversationId }),
      })
      const json = await res.json()
      
      // Replace temp message with real messages (fetch fresh from server)
      const { fetchMessages } = get()
      await fetchMessages(currentConversationId)
      
      if (json.data?.sources) {
        set({ lastSources: json.data.sources })
      }
      
      // Update conversation title if it's the first message
      const { conversations } = get()
      const currentConv = conversations.find((c) => c.id === currentConversationId)
      if (currentConv && currentConv.title === '新对话') {
        const newTitle = content.slice(0, 20) + (content.length > 20 ? '...' : '')
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === currentConversationId ? { ...c, title: newTitle } : c
          ),
        }))
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      // Remove optimistic message on error
      set((state) => ({
        messages: state.messages.filter((m) => m.id !== tempUserMsg.id),
      }))
    } finally {
      set({ isSending: false })
    }
  },
  
  addKnowledgeEntry: async (entry) => {
    try {
      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      })
      const json = await res.json()
      set((state) => ({
        knowledgeEntries: [json.data, ...state.knowledgeEntries],
      }))
    } catch (error) {
      console.error('Failed to add knowledge entry:', error)
      throw error
    }
  },
  
  deleteKnowledgeEntry: async (id) => {
    try {
      await fetch(`/api/knowledge/${id}`, { method: 'DELETE' })
      set((state) => ({
        knowledgeEntries: state.knowledgeEntries.filter((e) => e.id !== id),
      }))
    } catch (error) {
      console.error('Failed to delete knowledge entry:', error)
    }
  },
  
  seedKnowledgeBase: async () => {
    try {
      const res = await fetch('/api/seed', { method: 'POST' })
      const json = await res.json()
      // Refresh knowledge entries
      const { fetchKnowledgeEntries } = get()
      await fetchKnowledgeEntries()
      return json
    } catch (error) {
      console.error('Failed to seed knowledge base:', error)
      throw error
    }
  },
}))
