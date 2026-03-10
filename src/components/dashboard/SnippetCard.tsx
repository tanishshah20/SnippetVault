'use client'

import { format } from 'date-fns'
import { MoreVertical, Copy, Globe, Lock, Calendar, Eye, Heart } from 'lucide-react'
import { Snippet } from '@/types'
import { useUIStore } from '@/lib/store/ui-store'
import { SyntaxHighlighter } from './SyntaxHighlighter'

export function SnippetCard({ snippet }: { snippet: Snippet }) {
  const setActiveSnippetId = useUIStore(state => state.setActiveSnippetId)

  // Language colors mapped
  const langColors: Record<string, string> = {
    typescript: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    react: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
    python: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    sql: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
    tailwind: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  }
  
  const colorClass = langColors[snippet.language.toLowerCase()] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'

  return (
    <div 
      className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/10 transition-all flex flex-col cursor-pointer"
      onClick={() => setActiveSnippetId(snippet.id)}
    >
        <div className="p-5 flex flex-col flex-1">
            <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">{snippet.title}</h3>
                <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 -mr-1">
                    <MoreVertical className="w-5 h-5" />
                </button>
            </div>
            
            <div className="flex items-center gap-2 mb-4">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${colorClass.replace('bg-', 'bg-').replace('text-', 'text-')}`}>
                    {snippet.language}
                </span>
                <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${snippet.is_public ? 'bg-green-50/50 text-green-600 border-green-100 dark:bg-green-900/10 dark:text-green-400 dark:border-green-900/30' : 'bg-slate-50 text-slate-500 border-slate-100 dark:bg-slate-800/30 dark:text-slate-400 dark:border-slate-700'}`}>
                    {snippet.is_public ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {snippet.is_public ? 'Public' : 'Private'}
                </span>
            </div>

            {/* Syntax Highlighting block */}
            <div className="bg-[#0b0e14] rounded-xl p-3 font-mono text-xs mb-5 overflow-hidden relative max-h-[160px] border border-slate-800/50">
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button 
                      className="bg-slate-800/80 hover:bg-slate-700 text-white p-1.5 rounded-lg border border-slate-700 shadow-xl"
                      onClick={(e) => {
                          e.stopPropagation()
                          navigator.clipboard.writeText(snippet.code)
                      }}
                    >
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                </div>
                
                <SyntaxHighlighter code={snippet.code} language={snippet.language} previewLines={6} />
            </div>

            <div className="mt-auto">
                <div className="flex flex-wrap gap-2 mb-4">
                    {snippet.tags?.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
                            {tag}
                        </span>
                    ))}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                         <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                            <Calendar className="w-3.5 h-3.5" /> {format(new Date(snippet.updated_at || snippet.created_at), 'MMM dd, yyyy')}
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                            <Eye className="w-3.5 h-3.5" /> {snippet.view_count || 0}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                            <Heart className="w-3.5 h-3.5" /> {Math.floor((snippet.view_count || 0) / 4)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}
