'use client'

import Link from 'next/link'
import { UserNav } from '@/components/dashboard/UserNav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search, Terminal } from 'lucide-react'
import { useUIStore } from '@/lib/store/ui-store'
import { useDebounceCallback } from 'usehooks-ts'
import { useEffect, useRef } from 'react'

export function Navbar({ user, profile }: { user: any, profile: any }) {
  const { setSearchQuery, clearTags, clearLanguages, setIsSnippetFormOpen } = useUIStore()
  const inputRef = useRef<HTMLInputElement>(null)
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
  
  // Debounce the input search to prevent constant re-rendering of large lists
  const debouncedSearch = useDebounceCallback((value: string) => {
    setSearchQuery(value)
  }, 300)

  const handleMySnippetsClick = (e: React.MouseEvent) => {
    // If already on dashboard, just clear filters. Link will handle navigation otherwise.
    clearTags()
    clearLanguages()
    setSearchQuery('')
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-8">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
          <div className="bg-primary rounded-xl p-2 flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
            <Terminal className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">SnippetVault</h1>
        </Link>

        {/* Search Bar - NOW CENTERED AND WIDER */}
        <div className="flex-1 max-w-xl relative group flex items-center">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
            <Search className="w-5 h-5" />
          </div>
          <Input 
            ref={inputRef}
            type="text" 
            placeholder="Search snippets (e.g. 'auth', 'react', 'css')..." 
            className="w-full bg-slate-100 dark:bg-slate-800/50 border-transparent rounded-2xl h-11 pl-12 pr-12 text-sm focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary/30 transition-all placeholder:text-slate-400"
            onChange={(e) => debouncedSearch(e.target.value)}
          />
          <div className="absolute right-4 hidden sm:flex items-center gap-1 pointer-events-none text-[11px] font-bold text-slate-400">
            <kbd className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-sans shadow-sm">⌘K</kbd>
          </div>
        </div>

        {/* Actions & Profile */}
        <div className="flex items-center gap-5">
          <nav className="hidden lg:flex items-center gap-6 mr-4 text-sm font-medium text-slate-600 dark:text-slate-400">
            <Link href="/dashboard" onClick={handleMySnippetsClick} className="hover:text-primary transition-colors">My Snippets</Link>
            <Link href="/explore" className="hover:text-primary transition-colors">Explore</Link>
          </nav>

          <Button 
            onClick={() => setIsSnippetFormOpen(true)}
            className="hidden md:flex items-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-white px-5 h-10 font-semibold shadow-md shadow-primary/20 transition-all hover:translate-y-[-1px]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            New Snippet
          </Button>
          
          <Button 
            onClick={() => setIsSnippetFormOpen(true)}
            className="md:hidden flex rounded-2xl bg-primary hover:bg-primary/90 h-10 w-10 p-0 shadow-md shadow-primary/20" 
            size="icon"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
          </Button>
          
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
          
          <UserNav user={user} profile={profile} />
        </div>
      </div>
    </header>
  )
}
