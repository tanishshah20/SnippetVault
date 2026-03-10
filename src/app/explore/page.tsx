'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { SnippetCard } from '@/components/dashboard/SnippetCard'
import { useUIStore } from '@/lib/store/ui-store'
import { useMemo } from 'react'
import { Globe } from 'lucide-react'

export default function ExplorePage() {
  const { searchQuery } = useUIStore()

  const { data: snippets, isLoading } = useQuery({
    queryKey: ['public-snippets'],
    queryFn: () => api.getAllPublicSnippets(),
    staleTime: 60 * 1000,
  })

  const filteredSnippets = useMemo(() => {
    return (snippets || []).filter(snippet => {
      const matchesSearch =
        snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (snippet.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
        snippet.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        snippet.language.toLowerCase().includes(searchQuery.toLowerCase())

      return matchesSearch
    })
  }, [snippets, searchQuery])

  return (
    <main className="container mx-auto px-4 py-8 flex-1 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
                <Globe className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight">Explore Snippets</h2>
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-medium ml-12">
            Discover community-shared logic and best practices.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
            [1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden min-h-[400px] flex flex-col p-6 shadow-sm">
                    <div className="h-7 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse w-3/4 mb-4" />
                    <div className="flex gap-2 mb-6">
                      <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse w-20" />
                      <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse w-16" />
                    </div>
                    <div className="bg-slate-950 rounded-2xl p-4 h-48 animate-pulse mb-6" />
                    <div className="mt-auto flex justify-between items-center pt-5 border-t border-slate-50 dark:border-slate-800">
                       <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-24" />
                       <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-16" />
                    </div>
                </div>
            ))
        ) : (
            filteredSnippets.map(snippet => (
                <SnippetCard key={snippet.id} snippet={snippet} />
            ))
        )}
        
        {!isLoading && filteredSnippets.length === 0 && (
            <div className="col-span-full py-24 text-center">
                <p className="text-slate-500 text-lg font-medium">No public snippets found.</p>
            </div>
        )}
      </div>
    </main>
  )
}
