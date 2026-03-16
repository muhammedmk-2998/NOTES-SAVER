import { notFound, redirect } from 'next/navigation'
import { getNote } from '@/lib/actions/notes'
import NoteEditor from '@/components/NoteEditor'
import { createClient } from '@/lib/supabase/server'

export default async function NotePage({ params }: { params: { id: string } }) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const note = await getNote(id)

  if (!note) {
    notFound()
  }

  return <NoteEditor note={note} />
}
