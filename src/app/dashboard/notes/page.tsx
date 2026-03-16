import { getNotes } from '@/lib/actions/notes'
import { NoteCard } from '@/components/NoteCard'

export default async function AllNotesPage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const { q } = await searchParams
  let notes = await getNotes({ includeArchived: true })

  if (q) {
    const query = q.toLowerCase()
    notes = notes.filter((note: any) => 
      note.title.toLowerCase().includes(query) || 
      note.content.toLowerCase().includes(query) ||
      note.tags.some((tag: string) => tag.toLowerCase().includes(query))
    )
  }

  return (
    <div className="container mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {q ? `Notes matching "${q}"` : 'All Notes'}
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            {q ? `Found ${notes.length} notes` : 'Every single thought, organized in one place.'}
          </p>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-zinc-500 dark:text-zinc-400">
            {q ? 'No notes found matching your search.' : "You don't have any notes yet."}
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
