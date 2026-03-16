'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon, Monitor } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'

export function ThemeSettings() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const themes = [
    { name: 'Light', value: 'light', icon: Sun },
    { name: 'Dark', value: 'dark', icon: Moon },
    { name: 'System', value: 'system', icon: Monitor },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {themes.map((t) => {
        const Icon = t.icon
        const isActive = theme === t.value

        return (
          <button
            key={t.value}
            onClick={() => setTheme(t.value)}
            className={cn(
              "flex flex-col items-center gap-3 rounded-xl border-2 p-4 transition-all duration-200",
              isActive 
                ? "border-indigo-600 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-900/20" 
                : "border-zinc-100 bg-white hover:border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            )}
          >
            <div className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
              isActive 
                ? "bg-indigo-600 text-white dark:bg-indigo-500" 
                : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
            )}>
              <Icon className="h-5 w-5" />
            </div>
            <span className={cn(
              "text-sm font-medium",
              isActive ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-600 dark:text-zinc-400"
            )}>
              {t.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
