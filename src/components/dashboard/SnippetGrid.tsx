'use client'

import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { SnippetCard } from './SnippetCard'
import { SnippetForm } from './SnippetForm'
import { FilterSection } from './FilterSection'
import { useUIStore } from '@/lib/store/ui-store'
import { useSupabaseUser } from '@/lib/hooks/use-supabase-user'

export function SnippetGrid() {
  const { user } = useSupabaseUser()
  const { searchQuery, selectedTags, selectedLanguages, isSnippetFormOpen, setIsSnippetFormOpen } = useUIStore()

  const { data: snippets, isLoading } = useQuery({
    queryKey: ['snippets', user?.id],
    queryFn: () => api.getSnippets(user!.id),
    staleTime: 60 * 1000,
    enabled: !!user?.id,
  })

  // Derive unique languages with counts from the user's actual snippets
  const languages = useMemo(() => {
    if (!snippets) return []
    const counts: Record<string, number> = {}
    snippets.forEach(s => {
      if (s.language) counts[s.language] = (counts[s.language] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [snippets])

  // Client-side filtering: search + tags + language
  const filteredSnippets = useMemo(() => {
    return (snippets || []).filter(snippet => {
      const matchesSearch =
        snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (snippet.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
        snippet.code.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every(tag => snippet.tags?.includes(tag))

      const matchesLanguage =
        selectedLanguages.length === 0 ||
        selectedLanguages.includes(snippet.language)

      return matchesSearch && matchesTags && matchesLanguage
    })
  }, [snippets, searchQuery, selectedTags, selectedLanguages])

  function clearAllFilters() {
    useUIStore.getState().setSearchQuery('')
    useUIStore.getState().clearTags()
    useUIStore.getState().clearLanguages()
  }

  return (
    <>
      <FilterSection languages={languages} isLoading={isLoading} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <button 
            onClick={() => setIsSnippetFormOpen(true)}
            className="group border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50 flex flex-col items-center justify-center p-12 gap-5 hover:border-primary/50 hover:bg-primary/[0.02] transition-all min-h-[400px]"
          >
              <div className="size-16 rounded-3xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-xl shadow-slate-200/50 dark:shadow-none transition-all group-hover:scale-110 group-hover:shadow-primary/20 group-hover:bg-primary group-hover:text-white">
                  <Plus className="w-10 h-10 stroke-[2.5]" />
              </div>
              <div className="text-center">
                  <p className="font-extrabold text-lg text-slate-900 dark:text-slate-100">Create New Snippet</p>
                  <p className="text-sm text-slate-400 font-medium mt-1">Share your logic with the world</p>
              </div>
          </button>

        {isLoading ? (
            [1, 2].map((i) => (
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
        
        {!isLoading && filteredSnippets.length === 0 && snippets?.length !== 0 && (
            <div className="col-span-full py-12 text-center flex flex-col items-center justify-center">
                <p className="text-slate-500 mb-4">No snippets found matching your filters.</p>
                <button onClick={clearAllFilters} className="text-primary hover:underline font-medium">Clear Filters</button>
            </div>
        )}
      </div>

      <SnippetForm open={isSnippetFormOpen} onOpenChange={setIsSnippetFormOpen} />
    </>
  )
}

