'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import { Plus, Trash2, BookOpen, Search, Database, Sparkles, FileText, Tag } from 'lucide-react'

const CATEGORIES = ['产品介绍', '售后服务', '技术支持', '公司政策', '通用']

const CATEGORY_COLORS: Record<string, string> = {
  '产品介绍': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  '售后服务': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  '技术支持': 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400',
  '公司政策': 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
  '通用': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
}

export function KnowledgePanel() {
  const {
    knowledgeEntries,
    fetchKnowledgeEntries,
    addKnowledgeEntry,
    deleteKnowledgeEntry,
    seedKnowledgeBase,
  } = useAppStore()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)
  const [newEntry, setNewEntry] = useState({
    title: '',
    content: '',
    category: '通用',
    tags: '',
  })

  useEffect(() => {
    fetchKnowledgeEntries()
  }, [fetchKnowledgeEntries])

  const filteredEntries = knowledgeEntries.filter((entry) => {
    const matchesSearch =
      !search ||
      entry.title.toLowerCase().includes(search.toLowerCase()) ||
      entry.content.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = !selectedCategory || entry.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = [...new Set(knowledgeEntries.map((e) => e.category))]

  const handleAdd = async () => {
    if (!newEntry.title.trim() || !newEntry.content.trim()) return
    await addKnowledgeEntry(newEntry)
    setNewEntry({ title: '', content: '', category: '通用', tags: '' })
    setIsAddDialogOpen(false)
  }

  const handleSeed = async () => {
    setIsSeeding(true)
    try {
      await seedKnowledgeBase()
    } finally {
      setIsSeeding(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            <h2 className="text-lg font-semibold">知识库管理</h2>
            <Badge variant="secondary" className="text-xs">
              {knowledgeEntries.length} 条
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSeed}
              variant="outline"
              size="sm"
              disabled={isSeeding || knowledgeEntries.length > 0}
            >
              <Sparkles className="mr-1 h-3.5 w-3.5" />
              {isSeeding ? '导入中...' : '导入示例'}
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  添加条目
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>添加知识条目</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">标题 *</Label>
                    <Input
                      id="title"
                      placeholder="知识条目标题"
                      value={newEntry.title}
                      onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>分类</Label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => (
                        <Badge
                          key={cat}
                          variant={newEntry.category === cat ? 'default' : 'outline'}
                          className="cursor-pointer"
                          onClick={() => setNewEntry({ ...newEntry, category: cat })}
                        >
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">内容 *</Label>
                    <Textarea
                      id="content"
                      placeholder="知识条目的详细内容..."
                      value={newEntry.content}
                      onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                      rows={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tags">标签（用逗号分隔）</Label>
                    <Input
                      id="tags"
                      placeholder="标签1,标签2,标签3"
                      value={newEntry.tags}
                      onChange={(e) => setNewEntry({ ...newEntry, tags: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    取消
                  </Button>
                  <Button onClick={handleAdd} disabled={!newEntry.title.trim() || !newEntry.content.trim()}>
                    添加
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search and Category Filter */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="搜索知识库..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge
            variant={selectedCategory === null ? 'default' : 'outline'}
            className="cursor-pointer text-xs"
            onClick={() => setSelectedCategory(null)}
          >
            全部 ({knowledgeEntries.length})
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              className="cursor-pointer text-xs"
              onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
            >
              {cat} ({knowledgeEntries.filter((e) => e.category === cat).length})
            </Badge>
          ))}
        </div>
      </div>

      {/* Knowledge Entries List */}
      <ScrollArea className="flex-1 p-4">
        {filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
              <Database className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium mb-1">知识库为空</p>
            <p className="text-xs text-muted-foreground mb-4">
              点击「导入示例」快速体验，或手动添加知识条目
            </p>
            <Button
              onClick={handleSeed}
              variant="outline"
              size="sm"
              disabled={isSeeding || knowledgeEntries.length > 0}
            >
              <Sparkles className="mr-1 h-3.5 w-3.5" />
              导入示例数据
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => (
              <Card key={entry.id} className="group hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <CardTitle className="text-sm leading-tight">{entry.title}</CardTitle>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium ${CATEGORY_COLORS[entry.category] || CATEGORY_COLORS['通用']}`}>
                          {entry.category}
                        </span>
                        {entry.tags &&
                          entry.tags.split(',').map((tag) => (
                            <span key={tag} className="inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                              <Tag className="h-2.5 w-2.5" />
                              {tag.trim()}
                            </span>
                          ))}
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>删除知识条目</AlertDialogTitle>
                          <AlertDialogDescription>
                            确定要删除「{entry.title}」吗？此操作不可撤销。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteKnowledgeEntry(entry.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            删除
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {entry.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
