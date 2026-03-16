import { getNotes } from '@/lib/actions/notes'
import { NoteCard } from '@/components/NoteCard'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const { q } = await searchParams
  let notes = await getNotes()
  const isSchemaError = Array.isArray(notes) && (notes as any)._error?.code === '42703'

  if (q && !isSchemaError) {
    const query = q.toLowerCase()
    notes = notes.filter((note: any) => 
      note.title.toLowerCase().includes(query) || 
      note.content.toLowerCase().includes(query) ||
      note.tags.some((tag: string) => tag.toLowerCase().includes(query))
    )
  }

  return (
    <div className="container mx-auto">
      <div className="mb-8 items-center justify-between flex">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {q ? `Search results for "${q}"` : 'My Notes'}
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            {q ? `Found ${notes.length} notes` : 'Manage and organize your thoughts.'}
          </p>
        </div>
      </div>

      {isSchemaError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-red-200 bg-red-50 p-12 text-center dark:border-red-900/30 dark:bg-red-900/10">
          <h2 className="text-xl font-bold text-red-700 dark:text-red-500">Database Schema Update Required</h2>
          <p className="mt-2 max-w-md text-red-600 dark:text-red-400">
            Database structure needs an update. Please run these SQL commands in your Supabase SQL Editor:
          </p>
          <div className="mt-4 flex flex-col gap-2 rounded bg-zinc-100 p-4 text-left font-mono text-xs dark:bg-zinc-900">
            <code className="text-red-700 dark:text-red-400">ALTER TABLE notes ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN NOT NULL DEFAULT FALSE;</code>
            <code className="text-red-700 dark:text-red-400">ALTER TABLE notes ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE;</code>
          </div>
        </div>
      ) : notes.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-zinc-500 dark:text-zinc-400">
            {q ? 'No notes found matching your search.' : "You don't have any notes yet."}
          </p>
          <p className="text-sm text-zinc-400">
            {q ? 'Try a different search term.' : 'Click "New Note" to get started.'}
          </p>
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
