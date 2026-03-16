import { Sidebar } from '@/components/layout/Sidebar'
import { Navbar } from '@/components/layout/Navbar'
import { Suspense } from 'react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-white dark:bg-zinc-950">
      <Sidebar />
      <div className="flex flex-1 flex-col lg:pl-64">
        <Suspense fallback={<div className="h-16 border-b border-zinc-100 bg-white dark:border-zinc-800 dark:bg-zinc-950" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
