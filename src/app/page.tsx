'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Zap, Shield, Cloud } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      {/* Navigation */}
      <header className="fixed top-0 z-50 w-full border-b border-zinc-100 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="rounded-lg bg-indigo-600 p-1.5 text-white">
              <Zap className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Notes Saver</span>
          </motion.div>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-zinc-600 dark:text-zinc-400">Log In</Button>
            </Link>
            <Link href="/login">
              <Button className="bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200">
                Get Started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:py-32">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_45%_at_50%_50%,rgba(79,70,229,0.05)_0,rgba(255,255,255,0)_100%)] dark:bg-[radial-gradient(45%_45%_at_50%_50%,rgba(79,70,229,0.1)_0,rgba(9,9,11,0)_100%)]" />
          <div className="container mx-auto max-w-4xl text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6 text-5xl font-extrabold tracking-tight text-zinc-900 sm:text-7xl dark:text-zinc-50"
            >
              Save your ideas <span className="text-indigo-600">instantly</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-10 text-xl leading-relaxed text-zinc-600 dark:text-zinc-400"
            >
              A fast, minimal notes app powered by AI-ready infrastructure. 
              Organize your thoughts, collaborate seamlessly, and never lose an idea again.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link href="/login">
                <Button size="lg" className="h-14 gap-2 px-8 text-lg font-semibold">
                  Start for free <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <p className="text-sm text-zinc-500">No credit card required</p>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t border-zinc-100 bg-zinc-50 px-4 py-24 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="container mx-auto">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Built for speed and simplicity</h2>
              <p className="text-zinc-600 dark:text-zinc-400">Everything you need to capture your thoughts without the clutter.</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard 
                index={0}
                icon={<Zap className="h-6 w-6 text-indigo-600" />}
                title="Fast capture"
                description="Instantly save notes with a minimal, distraction-free editor that stays out of your way."
              />
              <FeatureCard 
                index={1}
                icon={<Shield className="h-6 w-6 text-indigo-600" />}
                title="Smart organization"
                description="Easily categorize your notes with tags and powerful search to find what you need in seconds."
              />
              <FeatureCard 
                index={2}
                icon={<Cloud className="h-6 w-6 text-indigo-600" />}
                title="Cloud synced"
                description="Your notes are securely stored in the cloud and synced across all your devices in real-time."
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-100 py-12 dark:border-zinc-800">
        <div className="container mx-auto px-4 text-center text-zinc-500 dark:text-zinc-400">
          <p>© 2024 Notes Saver. Built with Next.js and Supabase.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description, index }: { icon: React.ReactNode, title: string, description: string, index: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-4 inline-flex rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/30">
        {icon}
      </div>
      <h3 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">{title}</h3>
      <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">{description}</p>
    </motion.div>
  )
}
