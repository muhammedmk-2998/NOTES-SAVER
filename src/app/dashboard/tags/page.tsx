import { getNotes } from '@/lib/actions/notes'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Tag as TagIcon, ChevronRight } from 'lucide-react'

export default async function TagsPage() {
  const notes = await getNotes()
  
  // Extract unique tags and count notes for each
  const tagMap: Record<string, number> = {}
  notes.forEach((note: any) => {
    note.tags?.forEach((tag: string) => {
      tagMap[tag] = (tagMap[tag] || 0) + 1
    })
  })

  const sortedTags = Object.entries(tagMap).sort((a, b) => b[1] - a[1])

  return (
    <div className="container mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Tags</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Browse your notes by category.</p>
      </div>

      {sortedTags.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-zinc-500 dark:text-zinc-400">No tags found. Add tags to your notes to see them here.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sortedTags.map(([tag, count], index) => (
            <Link key={tag} href={`/dashboard?q=${encodeURIComponent(tag)}`}>
              <Card className="cursor-pointer transition-all hover:border-indigo-200 hover:shadow-md dark:hover:border-indigo-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
                      <TagIcon className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-lg font-bold">{tag}</CardTitle>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {count} {count === 1 ? 'note' : 'notes'}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
