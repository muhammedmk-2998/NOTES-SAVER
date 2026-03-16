'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [errorStatus, setErrorStatus] = useState<string | null>(null)
  const supabase = createClient()

  const handleGoogleLogin = async () => {
    if (!supabase) {
      setErrorStatus('Supabase is not configured. Please add your credentials to .env.local')
      return
    }

    setLoading(true)
    setErrorStatus(null)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        throw error
      }
    } catch (err: any) {
      console.error('Error logging in:', err.message)
      setErrorStatus(err.message || 'An error occurred during login')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
      <Card className="w-full max-w-md border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <LogIn className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription>
            Log in to your Notes Saver account to continue
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {errorStatus && (
            <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {errorStatus}
            </div>
          )}
          <Button 
            variant="outline" 
            onClick={handleGoogleLogin} 
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 border-zinc-200 font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M12.48 10.92v3.28h7.84c-.24 1.84-.901 3.28-2.071 4.45-1.171 1.17-2.91 2.48-5.77 2.48-4.66 0-8.39-3.79-8.39-8.45s3.73-8.45 8.39-8.45c2.51 0 4.29 1.11 5.6 2.37l2.45-2.45C18.66 2.42 15.7 1 12.48 1c-5.9 0-10.74 4.84-10.74 10.74s4.84 10.74 10.74 10.74c3.21 0 5.66-1.07 7.55-3.04 1.95-1.95 2.56-4.69 2.56-7.01 0-.66-.06-1.28-.18-1.85h-9.91z"
                />
              </svg>
            )}
            Continue with Google
          </Button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-zinc-200 dark:border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                Securely powered by Supabase
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
