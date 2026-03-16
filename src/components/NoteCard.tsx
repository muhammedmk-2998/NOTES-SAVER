'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { motion } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Pin, Star, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { updateNote } from '@/lib/actions/notes'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface NoteCardProps {
  id: string
  title: string
  content: string
  tags: string[]
  updated_at: string
  is_pinned?: boolean
  is_favorite?: boolean
  is_archived?: boolean
  index: number
}

export function NoteCard({ id, title, content, tags, updated_at, is_pinned: initialIsPinned, is_favorite: initialIsFavorite, is_archived: initialIsArchived, index }: NoteCardProps) {
  const [isPinned, setIsPinned] = useState(initialIsPinned)
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite)
  const [isArchived, setIsArchived] = useState(initialIsArchived)

  const handleTogglePin = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const newValue = !isPinned
    setIsPinned(newValue)
    try {
      await updateNote(id, { is_pinned: newValue })
    } catch (error) {
      setIsPinned(!newValue)
    }
  }

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const newValue = !isFavorite
    setIsFavorite(newValue)
    try {
      await updateNote(id, { is_favorite: newValue })
    } catch (error) {
      setIsFavorite(!newValue)
    }
  }

  const handleToggleArchive = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const newValue = !isArchived
    setIsArchived(newValue)
    try {
      await updateNote(id, { is_archived: newValue })
    } catch (error) {
      setIsArchived(!newValue)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link href={`/notes/${id}`} className="group block h-full">
        <Card className={cn(
          "relative h-full cursor-pointer transition-all hover:border-indigo-200 hover:shadow-md dark:hover:border-indigo-800",
          isPinned && "border-indigo-200 bg-indigo-50/10 dark:border-indigo-800"
        )}>
          <div className="absolute right-2 top-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-7 w-7 rounded-full transition-colors",
                isFavorite ? "text-amber-500 bg-amber-50 dark:bg-amber-950/30 opacity-100" : "text-zinc-400"
              )}
              onClick={handleToggleFavorite}
            >
              <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-7 w-7 rounded-full transition-colors",
                isPinned ? "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 opacity-100" : "text-zinc-400"
              )}
              onClick={handleTogglePin}
            >
              <Pin className={cn("h-4 w-4", isPinned && "fill-current")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-7 w-7 rounded-full transition-colors hover:text-zinc-900 dark:hover:text-zinc-50",
                isArchived ? "text-zinc-900 bg-zinc-100 dark:bg-zinc-800 opacity-100" : "text-zinc-400"
              )}
              onClick={handleToggleArchive}
            >
              <Archive className="h-4 w-4" />
            </Button>
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="line-clamp-1 text-lg font-bold pr-6">{title || 'Untitled Note'}</CardTitle>
            <div className="flex flex-wrap gap-1 mt-1">
              {tags.map((tag) => (
                <span 
                  key={tag} 
                  className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <p className="line-clamp-3 text-sm text-zinc-500 dark:text-zinc-400">
              {content || 'No content yet...'}
            </p>
            <div className="mt-4 text-[10px] text-zinc-400">
              Edited {formatDistanceToNow(new Date(updated_at), { addSuffix: true })}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}
