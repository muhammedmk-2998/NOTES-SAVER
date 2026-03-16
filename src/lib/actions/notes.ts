'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createNote() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { data, error } = await supabase
    .from('notes')
    .insert({
      user_id: user.id,
      title: 'Untitled Note',
      content: '',
      tags: [],
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating note:', error)
    if (error.code === '42P01') {
      throw new Error('The "notes" table does not exist. Please run the setup SQL in the Supabase SQL Editor.')
    }
    throw new Error(error.message || 'Failed to create note')
  }

  revalidatePath('/dashboard')
  return data
}

export async function getNotes(options?: { includeArchived?: boolean, onlyFavorites?: boolean }) {
  const supabase = await createClient()

  let query = supabase
    .from('notes')
    .select('*')

  if (!options?.includeArchived) {
    query = query.eq('is_archived', false)
  }

  if (options?.onlyFavorites) {
    query = query.eq('is_favorite', true)
  }

  const { data, error } = await query
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching notes:', error)
    if (error.code === '42703') {
      const errResponse = [] as any
      errResponse._error = error
      return errResponse
    }
    return []
  }

  return data
}

export async function getArchivedNotes() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('is_archived', true)
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching archived notes:', error)
    return []
  }

  return data
}

export async function getNote(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching note:', error)
    if (error.code === '42703') {
      throw new Error('Database schema mismatch. Please update your Supabase schema (run the SQL in SQL Editor).')
    }
    return null
  }

  return data
}

export async function updateNote(id: string, updates: { 
  title?: string, 
  content?: string, 
  tags?: string[], 
  is_pinned?: boolean,
  is_favorite?: boolean,
  is_archived?: boolean
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('notes')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error updating note:', error)
    if (error.code === '42703') {
      throw new Error('Database schema mismatch. Please run the updated SQL in your Supabase SQL Editor.')
    }
    throw new Error(error.message || 'Failed to update note')
  }

  revalidatePath('/dashboard')
  revalidatePath(`/notes/${id}`)
}

export async function deleteNote(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting note:', error)
    throw new Error('Failed to delete note')
  }

  revalidatePath('/dashboard')
}
