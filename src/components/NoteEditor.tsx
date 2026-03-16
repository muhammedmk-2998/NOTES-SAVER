'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, Trash2, Tag as TagIcon, X, Pin, Download, Star, Archive, 
  Sparkles, Wand2, ListChecks, Hash, FileText, Loader2,
  Bold, Italic, Underline as UnderlineIcon, Type
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { updateNote, deleteNote } from '@/lib/actions/notes'
import { summarizeNote, rewriteNote, generateNoteFromTopic, convertToTodoList, suggestTags } from '@/lib/actions/ai'
import debounce from 'lodash.debounce'
import { cn } from '@/lib/utils'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Underline } from '@tiptap/extension-underline'
import { FontFamily } from '@tiptap/extension-font-family'
import { TextStyle } from '@tiptap/extension-text-style'

interface NoteEditorProps {
  note: {
    id: string
    title: string
    content: string
    tags: string[]
    is_pinned: boolean
    is_favorite: boolean
    is_archived: boolean
    created_at: string
  }
}

export default function NoteEditor({ note: initialNote }: NoteEditorProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initialNote.title)
  const [content, setContent] = useState(initialNote.content)
  const [tags, setTags] = useState<string[]>(initialNote.tags || [])
  const [isPinned, setIsPinned] = useState(initialNote.is_pinned || false)
  const [isFavorite, setIsFavorite] = useState(initialNote.is_favorite || false)
  const [isArchived, setIsArchived] = useState(initialNote.is_archived || false)
  const [tagInput, setTagInput] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  const debouncedSave = useCallback(
    debounce(async (id: string, updates: any) => {
      setIsSaving(true)
      try {
        await updateNote(id, updates)
        setLastSaved(new Date())
      } catch (error) {
        console.error('Failed to autosave:', error)
      } finally {
        setIsSaving(false)
      }
    }, 1000),
    []
  )

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      FontFamily,
    ],
    content: initialNote.content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'prose dark:prose-invert max-w-none focus:outline-none min-h-[500px] text-lg leading-relaxed text-zinc-700 dark:text-zinc-300',
      },
    },
  })

  // Update editor content if it changes externally (e.g. from AI)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  useEffect(() => {
    const hasChanged = 
      title !== initialNote.title || 
      content !== initialNote.content || 
      JSON.stringify(tags) !== JSON.stringify(initialNote.tags) ||
      isPinned !== initialNote.is_pinned ||
      isFavorite !== initialNote.is_favorite ||
      isArchived !== initialNote.is_archived

    if (hasChanged) {
      debouncedSave(initialNote.id, { 
        title, 
        content, 
        tags, 
        is_pinned: isPinned,
        is_favorite: isFavorite,
        is_archived: isArchived
      })
    }
  }, [title, content, tags, isPinned, isFavorite, isArchived, initialNote])

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(initialNote.id)
        router.push('/dashboard')
      } catch (error) {
        console.error('Failed to delete note:', error)
      }
    }
  }

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()])
      }
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleDownload = () => {
    const markdownContent = `# ${title}\n\nTags: ${tags.join(', ')}\n\n${content}`
    const blob = new Blob([markdownContent], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'note'}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const [saveError, setSaveError] = useState<string | null>(null)

  const [isAiLoading, setIsAiLoading] = useState(false)
  const [aiPrompt, setAiPrompt] = useState('')
  const [showAiInput, setShowAiInput] = useState(false)

  const handleAiAction = async (action: 'summarize' | 'rewrite' | 'generate' | 'todo' | 'tags') => {
    if (isAiLoading) return
    setIsAiLoading(true)
    setSaveError(null)
    
    try {
      let result = ""
      switch (action) {
        case 'summarize':
          result = await summarizeNote(content)
          if (result) {
            const summaryHtml = `<hr /><p><strong>Summary:</strong></p><p>${result.replace(/\n/g, '<br />')}</p>`
            setContent(prev => `${prev}${summaryHtml}`)
          }
          break
        case 'rewrite':
          result = await rewriteNote(content, 'Improve grammar and flow.')
          if (result) setContent(result)
          break
        case 'generate':
          if (!aiPrompt.trim()) {
            setShowAiInput(true)
            setIsAiLoading(false)
            return
          }
          result = await generateNoteFromTopic(aiPrompt)
          if (result) {
            const formattedResult = result.split('\n').map(p => `<p>${p}</p>`).join('')
            setContent(formattedResult)
            setAiPrompt('')
            setShowAiInput(false)
          }
          break
        case 'todo':
          result = await convertToTodoList(content)
          if (result) {
            const todoHtml = result.split('\n').map(line => `<p>${line}</p>`).join('')
            setContent(todoHtml)
          }
          break
        case 'tags':
          const suggested = await suggestTags(content)
          const newTags = Array.from(new Set([...tags, ...suggested]))
          setTags(newTags)
          break
      }
    } catch (error: any) {
      console.error('AI operation failed:', error)
      setSaveError('AI feature failed: ' + error.message)
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleSave = async () => {
    if (isSaving) return
    setIsSaving(true)
    setSaveError(null)
    try {
      await updateNote(initialNote.id, { 
        title, 
        content, 
        tags, 
        is_pinned: isPinned,
        is_favorite: isFavorite,
        is_archived: isArchived
      })
      setLastSaved(new Date())
    } catch (error: any) {
      console.error('Failed to save note:', error)
      setSaveError(error.message || 'Failed to save changes')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-zinc-100 bg-white/80 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="text-sm">
            {isSaving ? (
              <span className="flex items-center gap-2 text-zinc-500">
                <div className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                Saving...
              </span>
            ) : saveError ? (
              <span className="text-red-500 font-medium">{saveError}</span>
            ) : lastSaved ? (
              <span className="text-zinc-500">Saved at {lastSaved.toLocaleTimeString()}</span>
            ) : (
              <span className="text-zinc-500">All changes saved</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            size="sm" 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsFavorite(!isFavorite)}
            className={cn(
              "transition-colors",
              isFavorite ? "text-amber-500 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30" : "text-zinc-500"
            )}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Star className={cn("h-5 w-5", isFavorite && "fill-current")} />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsPinned(!isPinned)}
            className={cn(
              "transition-colors",
              isPinned ? "text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/30" : "text-zinc-500"
            )}
            title={isPinned ? "Unpin note" : "Pin note"}
          >
            <Pin className={cn("h-5 w-5", isPinned && "fill-current")} />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsArchived(!isArchived)}
            className={cn(
              "transition-colors",
              isArchived ? "text-zinc-900 bg-zinc-100 dark:bg-zinc-800" : "text-zinc-500"
            )}
            title={isArchived ? "Unarchive note" : "Archive note"}
          >
            <Archive className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleDownload}
            className="text-zinc-500 hover:text-indigo-600"
            title="Download as Markdown"
          >
            <Download className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleDelete} className="text-zinc-500 hover:text-red-500" title="Delete note">
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl p-6 py-12">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          className="mb-6 w-full bg-transparent text-4xl font-bold tracking-tight text-zinc-900 focus:outline-none dark:text-zinc-50 sm:text-5xl"
        />

        <div className="mb-8 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span 
              key={tag} 
              className="group flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              <TagIcon className="h-3 w-3" />
              {tag}
              <button onClick={() => removeTag(tag)} className="ml-1 rounded-full p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="Add tag..."
            className="bg-transparent text-xs font-medium text-zinc-500 focus:outline-none dark:text-zinc-400"
          />
        </div>

        <div className="mb-10 rounded-2xl border border-indigo-100 bg-indigo-50/30 p-4 dark:border-indigo-900/30 dark:bg-indigo-950/20">
          <div className="mb-4 flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-5 w-5" />
            <h3 className="text-sm font-semibold tracking-wide uppercase">AI Assistant</h3>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleAiAction('summarize')}
              disabled={isAiLoading || !content}
              className="bg-white/50 backdrop-blur-sm dark:bg-zinc-900/50"
            >
              {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
              Summarize
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleAiAction('rewrite')}
              disabled={isAiLoading || !content}
              className="bg-white/50 backdrop-blur-sm dark:bg-zinc-900/50"
            >
              <Wand2 className="mr-2 h-4 w-4" />
              Rewrite
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleAiAction('todo')}
              disabled={isAiLoading || !content}
              className="bg-white/50 backdrop-blur-sm dark:bg-zinc-900/50"
            >
              <ListChecks className="mr-2 h-4 w-4" />
              Create To-Do
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleAiAction('tags')}
              disabled={isAiLoading || !content}
              className="bg-white/50 backdrop-blur-sm dark:bg-zinc-900/50"
            >
              <Hash className="mr-2 h-4 w-4" />
              Suggest Tags
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowAiInput(!showAiInput)}
              disabled={isAiLoading}
              className={cn(
                "bg-white/50 backdrop-blur-sm dark:bg-zinc-900/50",
                showAiInput && "border-indigo-500 text-indigo-600"
              )}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Note
            </Button>
          </div>

          {showAiInput && (
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="What should the note be about?"
                className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                onKeyDown={(e) => e.key === 'Enter' && handleAiAction('generate')}
              />
              <Button size="sm" onClick={() => handleAiAction('generate')} disabled={isAiLoading || !aiPrompt}>
                {isAiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate'}
              </Button>
            </div>
          )}
        </div>

        <div className="sticky top-16 z-20 mb-4 flex flex-wrap items-center gap-1 border-y border-zinc-100 bg-white py-2 dark:border-zinc-800 dark:bg-zinc-950">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={cn("h-8 w-8 p-0", editor?.isActive('bold') && "bg-zinc-100 dark:bg-zinc-800")}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={cn("h-8 w-8 p-0", editor?.isActive('italic') && "bg-zinc-100 dark:bg-zinc-800")}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            className={cn("h-8 w-8 p-0", editor?.isActive('underline') && "bg-zinc-100 dark:bg-zinc-800")}
          >
            <UnderlineIcon className="h-4 w-4" />
          </Button>
          <div className="mx-1 h-4 w-[1px] bg-zinc-200 dark:bg-zinc-700" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().setFontFamily('Inter').run()}
            className={cn("h-8 px-2 text-xs", editor?.isActive('textStyle', { fontFamily: 'Inter' }) && "bg-zinc-100 dark:bg-zinc-800")}
          >
            Sans
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().setFontFamily('serif').run()}
            className={cn("h-8 px-2 text-xs font-serif", editor?.isActive('textStyle', { fontFamily: 'serif' }) && "bg-zinc-100 dark:bg-zinc-800")}
          >
            Serif
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => editor?.chain().focus().setFontFamily('monospace').run()}
            className={cn("h-8 px-2 text-xs font-mono", editor?.isActive('textStyle', { fontFamily: 'monospace' }) && "bg-zinc-100 dark:bg-zinc-800")}
          >
            Mono
          </Button>
        </div>

        <EditorContent editor={editor} />
      </main>
    </div>
  )
}
