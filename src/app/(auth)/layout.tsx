import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Terminal } from 'lucide-react'

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      <header className="sticky top-0 z-50 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="bg-primary rounded-xl p-2 flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
              <Terminal className="text-white w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">SnippetVault</h2>
          </Link>
          {/* Auth nav links are rendered by the child pages */}
          <div id="auth-header-nav" />
        </div>
      </header>
      
      {children}
      
      <footer className="p-6 text-center text-slate-400 dark:text-slate-600 text-xs mt-auto">
        <p>© 2024 SnippetVault. Built for developers by developers.</p>
      </footer>
    </div>
  )
}
