'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Download, Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

export function DataManagement() {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const handleExport = async () => {
    setIsExporting(true)
    setMessage(null)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `notes_backup_${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setMessage({ type: 'success', text: 'Notes exported successfully!' })
    } catch (error: any) {
      console.error('Export failed:', error)
      setMessage({ type: 'error', text: `Export failed: ${error.message}` })
    } finally {
      setIsExporting(false)
    }
  }

  const parseMarkdown = (text: string, filename: string) => {
    const lines = text.split('\n')
    let title = filename.replace(/\.(md|txt)$/, '').replace(/^_+/, '')
    let tags: string[] = []
    let contentLines = []
    let foundHeader = false

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      
      // Extract title from first # header
      if (!foundHeader && line.startsWith('# ')) {
        title = line.replace('# ', '').trim()
        foundHeader = true
        continue
      }

      // Extract tags from "Tags:" line
      if (line.toLowerCase().startsWith('tags:')) {
        const tagsStr = line.substring(5).trim()
        if (tagsStr) {
          tags = tagsStr.split(',').map(t => t.trim()).filter(t => t !== '')
        }
        continue
      }

      contentLines.push(lines[i])
    }

    return {
      title,
      content: contentLines.join('\n').trim(),
      tags,
      is_pinned: false
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsImporting(true)
    setMessage(null)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      let totalSuccess = 0
      let totalFiles = files.length

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const text = await file.text()
        
        if (file.name.endsWith('.json')) {
          const importedNotes = JSON.parse(text)
          const notesArray = Array.isArray(importedNotes) ? importedNotes : [importedNotes]
          
          // Bulk insert in chunks of 50
          const chunkSize = 50
          for (let j = 0; j < notesArray.length; j += chunkSize) {
            const chunk = notesArray.slice(j, j + chunkSize).map((note: any) => ({
              title: note.title || 'Imported Note',
              content: note.content || '',
              tags: note.tags || [],
              is_pinned: note.is_pinned || false,
              is_favorite: note.is_favorite || false,
              is_archived: note.is_archived || false,
              user_id: user.id
            }))

            const { error } = await supabase.from('notes').insert(chunk)
            if (!error) totalSuccess += chunk.length
            else console.error('Bulk insert error:', error)
          }
        } else {
          // Markdown or text file
          const note = parseMarkdown(text, file.name)
          const { error } = await supabase.from('notes').insert({
            ...note,
            user_id: user.id
          })
          if (!error) totalSuccess++
          else console.error('Markdown insert error:', error)
        }
      }

      setMessage({ 
        type: 'success', 
        text: files.length === 1 && !files[0].name.endsWith('.json') 
          ? `Successfully imported "${files[0].name}"!`
          : `Successfully imported ${totalSuccess} notes!` 
      })
      
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (error: any) {
      console.error('Import failed:', error)
      setMessage({ type: 'error', text: `Import failed: ${error.message}` })
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button 
          variant="outline" 
          onClick={handleExport} 
          disabled={isExporting || isImporting}
          className="flex items-center gap-2"
        >
          {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export All Notes (JSON)
        </Button>

        <Button 
          variant="outline" 
          onClick={() => fileInputRef.current?.click()} 
          disabled={isExporting || isImporting}
          className="flex items-center gap-2"
        >
          {isImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Import Notes
        </Button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImport} 
          accept=".json,.md,.txt" 
          multiple
          className="hidden" 
        />
      </div>

      {message && (
        <div className={cn(
          "flex items-center gap-2 rounded-lg p-3 text-sm",
          message.type === 'success' ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
        )}>
          {message.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {message.text}
        </div>
      )}
    </div>
  )
}
