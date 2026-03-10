'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, formatDistanceToNow } from 'date-fns'
import { Copy, Trash2, Edit3, Share2, Globe, Lock, Download, Calendar, Clock, Eye, Heart, Loader2, User } from 'lucide-react'
import { toPng } from 'html-to-image'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useUIStore } from '@/lib/store/ui-store'
import { api } from '@/lib/api'
import { useSupabaseUser } from '@/lib/hooks/use-supabase-user'
import { SyntaxHighlighter } from './SyntaxHighlighter'
import { SnippetForm } from './SnippetForm'
import { ShareMenu } from './ShareMenu'

export function SnippetDetailPanel() {
  const queryClient = useQueryClient()
  const { user } = useSupabaseUser()
  const { activeSnippetId, setActiveSnippetId } = useUIStore()
  const [isEditing, setIsEditing] = useState(false)

  const { data: snippet, isLoading } = useQuery({
    queryKey: ['snippet', activeSnippetId],
    queryFn: () => activeSnippetId ? api.getSnippet(activeSnippetId) : null,
    enabled: !!activeSnippetId,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteSnippet(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData(['snippets', snippet?.user_id], (old: any) => 
        old ? old.filter((s: any) => s.id !== id) : old
      )
      toast.success('Snippet deleted')
      setActiveSnippetId(null)
    },
    onError: (err: Error) => toast.error('Failed to delete: ' + err.message)
  })

  const visibilityMutation = useMutation({
    mutationFn: (isPublic: boolean) => api.updateSnippet(activeSnippetId!, { is_public: isPublic }, snippet?.tags || []),
    onSuccess: (_, isPublic) => {
      queryClient.invalidateQueries({ queryKey: ['snippet', activeSnippetId] })
      queryClient.invalidateQueries({ queryKey: ['snippets', snippet?.user_id] })
      toast.success(`Snippet is now ${isPublic ? 'public' : 'private'}`)
    },
    onError: (err: Error) => toast.error('Failed to update visibility: ' + err.message)
  })

  const handleCopy = () => {
    if (snippet) {
      navigator.clipboard.writeText(snippet.code)
      toast.success('Code copied to clipboard')
    }
  }

  const handleExportImage = async () => {
    const el = document.getElementById('snippet-code-export')
    if (!el) return
    try {
      const dataUrl = await toPng(el, { backgroundColor: '#0b0e14', style: { padding: '24px' } })
      const link = document.createElement('a')
      link.download = `${snippet?.title || 'snippet'}.png`
      link.href = dataUrl
      link.click()
      toast.success('Image exported successfully')
    } catch {
      toast.error('Failed to export image')
    }
  }

  // Get file extension from language
  const getFileExtension = (lang: string) => {
    const map: Record<string, string> = {
      'typescript': '.ts', 'javascript': '.js', 'python': '.py', 'java': '.java',
      'go': '.go', 'rust': '.rs', 'sql': '.sql', 'html': '.html', 'css': '.css',
      'json': '.json', 'yaml': '.yml', 'markdown': '.md', 'bash': '.sh',
      'react': '.tsx', 'node.js': '.ts', 'tailwind': '.css', 'c++': '.cpp',
      'php': '.php', 'ruby': '.rb', 'swift': '.swift', 'kotlin': '.kt',
    }
    return map[lang.toLowerCase()] || '.txt'
  }

  return (
    <>
      <Sheet open={!!activeSnippetId} onOpenChange={(open) => !open && setActiveSnippetId(null)}>
        <SheetContent className="w-full sm:max-w-[540px] md:max-w-[700px] p-6 sm:p-8 border-l-slate-100 dark:border-l-slate-800 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {isLoading || !snippet ? (
              <div className="animate-pulse flex flex-col gap-4">
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                  <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded w-full mt-4" />
              </div>
          ) : (
            <div className="flex flex-col h-full overflow-x-hidden">
              {/* Header Section */}
              <SheetHeader className="mb-8 p-0">
                <div className="flex flex-col gap-4 pr-8 sm:pr-10">
                  
                  {/* Row 1: Actions */}
                  {(user?.id === snippet?.user_id) && (
                    <div className="flex items-center gap-2">
                        <Button 
                            size="sm"
                            className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold gap-1.5 h-8 px-4 text-xs shadow-sm transition-all active:scale-95"
                            onClick={() => setIsEditing(true)}
                        >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Button>
                        <ShareMenu snippetId={snippet.id} isPublic={snippet.is_public} title={snippet.title} />
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all h-8 w-8"
                            onClick={() => {
                            if (confirm('Are you sure you want to delete this snippet?')) {
                                deleteMutation.mutate(snippet.id)
                            }
                            }}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                  )}

                  {/* Row 2: Badges */}
                  <div className="flex items-center gap-3">
                    <span className="inline-flex font-extrabold text-[11px] bg-[#e6eeff] dark:bg-blue-900/30 text-blue-600 px-3 py-1.5 rounded-full tracking-widest">
                      {snippet.language.toUpperCase()}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-slate-50 dark:bg-slate-800 text-slate-500 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
                      {snippet.is_public ? <Globe className="w-3.5 h-3.5 text-green-600" /> : <Lock className="w-3.5 h-3.5" />}
                      {snippet.is_public ? 'Public' : 'Private'}
                    </span>
                  </div>

                  {/* Row 3: Title */}
                  <SheetTitle className="text-4xl font-black text-left text-slate-900 dark:text-white tracking-tight leading-tight wrap-break-word">
                    {snippet.title}{getFileExtension(snippet.language)}
                  </SheetTitle>

                  {/* Row 4: Timestamps */}
                  <div className="flex flex-col gap-2.5 text-xs font-bold text-slate-400 mt-1">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      Created {formatDistanceToNow(new Date(snippet.created_at), { addSuffix: true })}
                    </div>
                    {snippet.updated_at && snippet.updated_at !== snippet.created_at && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5" />
                        Updated {formatDistanceToNow(new Date(snippet.updated_at), { addSuffix: true })}
                      </div>
                    )}
                  </div>

                </div>
              </SheetHeader>

              <div className="h-px bg-slate-100 dark:bg-slate-800 w-full mb-8" />

              {/* Description Section */}
              {snippet.description && (
                <div className="mb-10 text-left">
                  <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-4 block">Description</Label>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm font-medium wrap-break-word">
                    {snippet.description}
                  </p>
                </div>
              )}

              {/* Source Code Section */}
              <div className="mb-10 space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Source Code</Label>
                  <button 
                    onClick={handleCopy}
                    className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:underline transition-all"
                  >
                    <Copy className="w-4 h-4" /> Copy Code
                  </button>
                </div>
                
                <div id="snippet-code-export" className="bg-[#1a1d27] rounded-2xl overflow-hidden border border-slate-800/50 shadow-2xl">
                  {/* File name tab bar */}
                  <div className="h-10 bg-[#1a1d27] flex items-center px-5 gap-3 border-b border-white/5">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 ml-2">
                      {snippet.title.toLowerCase().replace(/\s+/g, '-')}{getFileExtension(snippet.language)}
                    </span>
                  </div>
                  {/* Code */}
                  <div className="p-5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <SyntaxHighlighter code={snippet.code} language={snippet.language} />
                  </div>
                </div>
              </div>

              {/* Tags Section */}
              {snippet.tags && snippet.tags.length > 0 && (
                <div className="mb-10 space-y-4 text-left">
                  <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 block">Tags</Label>
                  <div className="flex flex-wrap gap-2">
                    {snippet.tags.map((tag: string) => (
                      <span key={tag} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold shadow-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="mt-auto pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-[10px] font-black text-blue-600">{snippet.title.charAt(0).toUpperCase()}</div>
                  <div className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>
                <span className="text-xs text-slate-400 font-semibold italic text-right">
                  {snippet.is_public ? 'Anyone with the link can view' : 'Only you can view this snippet'}
                </span>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit Form Modal */}
      {snippet && (
        <SnippetForm 
          snippet={snippet} 
          open={isEditing} 
          onOpenChange={setIsEditing} 
        />
      )}
    </>
  )
}
