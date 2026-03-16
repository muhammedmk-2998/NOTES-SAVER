'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  FileText, 
  Tag, 
  Settings, 
  LogOut, 
  Zap,
  Menu,
  X,
  Star,
  Archive
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'All Notes', href: '/dashboard/notes', icon: FileText },
  { name: 'Favorites', href: '/dashboard/favorites', icon: Star },
  { name: 'Tags', href: '/dashboard/tags', icon: Tag },
  { name: 'Archive', href: '/dashboard/archive', icon: Archive },
  { name: 'Settings', href: '/settings', icon: Settings },
]

interface SidebarContentProps {
  pathname: string
  handleLogout: () => void
  setIsOpen: (open: boolean) => void
}

function SidebarContent({ pathname, handleLogout, setIsOpen }: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-white px-3 py-4 dark:bg-zinc-950">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="rounded-lg bg-indigo-600 p-1.5 text-white">
          <Zap className="h-5 w-5" />
        </div>
        <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Notes Saver</span>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="mt-auto pb-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/30 dark:hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    router.refresh()
    router.push('/')
  }

  const toggleSidebar = () => setIsOpen(!isOpen)

  return (
    <>
      {/* Mobile Toggle */}
      <div className="fixed left-4 top-3.5 z-50 lg:hidden">
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-zinc-200 bg-white dark:border-zinc-800 lg:block">
        <SidebarContent pathname={pathname} handleLogout={handleLogout} setIsOpen={setIsOpen} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-zinc-900/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 z-50 h-screen w-72 border-r border-zinc-200 bg-white dark:border-zinc-800 lg:hidden"
            >
              <SidebarContent pathname={pathname} handleLogout={handleLogout} setIsOpen={setIsOpen} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
