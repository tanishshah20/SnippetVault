'use client'

import { useUIStore } from '@/lib/store/ui-store'
import { FilterX } from 'lucide-react'

// Language → colour accent map for visual variety
const LANG_COLOURS: Record<string, string> = {
  typescript:  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  javascript:  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
  python:      'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 border-green-200 dark:border-green-800',
  java:        'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 border-orange-200 dark:border-orange-800',
  rust:        'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800',
  go:          'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
  sql:         'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300 border-violet-200 dark:border-violet-800',
  html:        'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  css:         'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  php:         'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  ruby:        'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300 border-pink-200 dark:border-pink-800',
  'c++':       'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  swift:       'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  kotlin:      'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300 border-fuchsia-200 dark:border-fuchsia-800',
}

function langColour(language: string) {
  return LANG_COLOURS[language.toLowerCase()] ??
    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
}

interface FilterSectionProps {
  /** Unique languages derived from the user's actual snippets */
  languages: { name: string; count: number }[]
  isLoading?: boolean
}

export function FilterSection({ languages, isLoading }: FilterSectionProps) {
  const { selectedLanguages, toggleLanguage, clearLanguages } = useUIStore()

  return (
    <section className="mb-8">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Filter by Language
          </h2>

          {selectedLanguages.length > 0 && (
            <button
              onClick={clearLanguages}
              className="text-xs font-medium text-primary hover:underline flex items-center gap-1 transition-colors"
            >
              <FilterX className="w-4 h-4" />
              Clear Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {/* All button */}
          <button
            onClick={clearLanguages}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              selectedLanguages.length === 0
                ? 'bg-primary text-white border-primary'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-primary/50'
            }`}
          >
            All
          </button>

          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-8 w-20 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse"
                />
              ))
            : languages.map(({ name, count }) => {
                const isActive = selectedLanguages.includes(name)
                return (
                  <button
                    key={name}
                    onClick={() => toggleLanguage(name)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : langColour(name) + ' hover:opacity-80'
                    }`}
                  >
                    {name}
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-black/10 dark:bg-white/10'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
        </div>
      </div>
    </section>
  )
}
