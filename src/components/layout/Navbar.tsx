'use client'

import { Search, Plus, User, Moon, Sun, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { createNote } from '@/lib/actions/notes'
import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { theme, setTheme } = useTheme()
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState(searchParams.get('q') || '')

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (pathname === '/dashboard' || pathname === '/dashboard/notes') {
        const params = new URLSearchParams(searchParams)
        if (search) {
          params.set('q', search)
        } else {
          params.delete('q')
        }
        router.push(`${pathname}?${params.toString()}`)
      }
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [search, pathname, router, searchParams])

  const handleCreateNote = async () => {
    setLoading(true)
    try {
      const note = await createNote()
      if (note) {
        router.push(`/notes/${note.id}`)
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      console.error('Failed to create note:', error)
      alert(`Failed to create note: ${message}. Please ensure you have run the database setup SQL in Supabase.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-zinc-100 bg-white/80 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-50"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="h-9 w-9 text-zinc-500 dark:text-zinc-400"
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <Button 
          onClick={handleCreateNote} 
          disabled={loading}
          className="h-9 gap-2 px-4 text-sm"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Note</span>
        </Button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
          <User className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
        </div>
      </div>
    </header>
  )
}
