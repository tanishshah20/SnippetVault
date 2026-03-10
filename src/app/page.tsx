import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Terminal, Code2, Globe2, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
          <div className="size-8 bg-primary rounded-lg flex items-center justify-center font-bold text-white">
            <Terminal className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">SnippetVault</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
            Log in
          </Link>
          <Link href="/signup">
            <Button size="sm" className="rounded-full">Get Started</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1">
        <section className="py-24 px-6 text-center max-w-4xl mx-auto">
            <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-br from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                Your Code, Organized.
            </h2>
            <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                Save, tag, search, and share your most useful code snippets instantly. The lightweight, secure alternative to bloated gist managers tailored for modern developers.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/signup">
                    <Button size="lg" className="rounded-full px-8 text-base shadow-xl shadow-primary/20">
                        Start Vaulting for Free
                    </Button>
                </Link>
                <Link href="/login">
                    <Button size="lg" variant="outline" className="rounded-full px-8 text-base">
                        Sign into Dashboard
                    </Button>
                </Link>
            </div>
        </section>

        <section className="py-24 px-6 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="size-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                        <Code2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold">Smart Syntax Highlighting</h3>
                    <p className="text-slate-500 dark:text-slate-400">Beautiful code blocks with support for multiple languages and seamless copy-to-clipboard functionality.</p>
                </div>
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="size-16 rounded-2xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center">
                        <Globe2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold">Public & Private Profiles</h3>
                    <p className="text-slate-500 dark:text-slate-400">Keep your secret keys safe and share your clever algorithms with the world via your public developer profile.</p>
                </div>
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="size-16 rounded-2xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                        <Share2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold">Powerful Sharing</h3>
                    <p className="text-slate-500 dark:text-slate-400">Export snippets flawlessly to PNG, grant specific users read access, or generate public snapshot links.</p>
                </div>
            </div>
        </section>
      </main>
      
      <footer className="py-12 px-6 text-center text-slate-400 dark:text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} SnippetVault Systems. Built meticulously for developers.</p>
      </footer>
    </div>
  )
}
