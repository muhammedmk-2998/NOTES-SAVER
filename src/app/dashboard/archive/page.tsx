import { getArchivedNotes } from '@/lib/actions/notes'
import { NoteCard } from '@/components/NoteCard'
import { Archive } from 'lucide-react'

export default async function ArchivePage() {
  const notes = await getArchivedNotes()

  return (
    <div className="container mx-auto">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-lg bg-zinc-100 p-2 text-zinc-500 dark:bg-zinc-800">
          <Archive className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Archive</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Archived notes are hidden from your main dashboard.
          </p>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-zinc-500 dark:text-zinc-400">No archived notes.</p>
          <p className="text-sm text-zinc-400">Archive notes to declutter your workspace.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {notes.map((note: any, index: number) => (
            <NoteCard 
              key={note.id}
              id={note.id}
              title={note.title}
              content={note.content}
              tags={note.tags}
              updated_at={note.updated_at}
              is_pinned={note.is_pinned}
              is_favorite={note.is_favorite}
              is_archived={note.is_archived}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  )
}
