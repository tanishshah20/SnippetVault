'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useSupabaseUser } from '@/lib/hooks/use-supabase-user'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { X, ArrowLeft, Send, Sparkles, Code2, Tag, Globe, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Snippet } from '@/types'

type FormData = {
  title: string
  language: string
  description: string
  code: string
  is_public: boolean
  tags: string
}

const LANGUAGES = [
  'TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'Go', 'Rust', 'PHP', 
  'Ruby', 'Swift', 'Kotlin', 'SQL', 'HTML', 'CSS', 'JSON', 'YAML', 'Markdown'
]

export function SnippetForm({ 
  snippet, 
  open, 
  onOpenChange 
}: { 
  snippet?: Snippet | null, 
  open: boolean, 
  onOpenChange: (open: boolean) => void 
}) {
  const { user } = useSupabaseUser()
  const queryClient = useQueryClient()
  
  const { register, handleSubmit, control, reset, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      title: '',
      language: '',
      description: '',
      code: '',
      is_public: false,
      tags: '',
    }
  })

  const codeValue = watch('code') || ''

  useEffect(() => {
    if (snippet && open) {
      reset({
        title: snippet.title,
        language: snippet.language,
        description: snippet.description || '',
        code: snippet.code,
        is_public: snippet.is_public,
        tags: snippet.tags?.join(', ') || ''
      })
    } else if (!snippet && open) {
      reset({
        title: '',
        language: '',
        description: '',
        code: '',
        is_public: false,
        tags: '',
      })
    }
  }, [snippet, open, reset])

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const tagArray = data.tags.split(',').map(t => t.trim()).filter(Boolean)
      if (snippet) {
         await api.updateSnippet(snippet.id, {
            title: data.title,
            language: data.language,
            description: data.description,
            code: data.code,
            is_public: data.is_public
         }, tagArray)
      } else {
         await api.createSnippet({
            title: data.title,
            language: data.language,
            description: data.description,
            code: data.code,
            is_public: data.is_public,
            user_id: user!.id
         }, tagArray)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['snippets', user?.id] })
      if (snippet) queryClient.invalidateQueries({ queryKey: ['snippet', snippet.id] })
      
      toast.success(snippet ? 'Snippet updated' : 'Snippet created')
      onOpenChange(false)
    },
    onError: (err: Error) => {
      toast.error('Failed to save snippet: ' + err.message)
    }
  })

  const onSubmit = (data: FormData) => {
    mutation.mutate(data)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] bg-white dark:bg-slate-950 flex flex-col animate-in fade-in zoom-in duration-200">
      {/* Header */}
      <header className="h-16 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-6 bg-white dark:bg-slate-950 shrink-0">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-slate-500 hover:text-slate-900 border border-slate-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="h-6 w-px bg-slate-100" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {snippet ? 'Edit Snippet' : 'Create New Snippet'}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-slate-500"
          >
            Draft
          </Button>
          <Button 
            onClick={handleSubmit(onSubmit)} 
            disabled={mutation.isPending}
            className="rounded-xl bg-primary hover:bg-primary/90 text-white px-6 font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
          >
            {mutation.isPending ? 'Publishing...' : (
                <>
                    <Send className="w-4 h-4 mr-2" />
                    Publish Snippet
                </>
            )}
          </Button>
        </div>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex overflow-hidden">
        {/* Left Column: Configuration */}
        <aside className="w-80 border-r border-slate-100 dark:border-slate-800 p-8 overflow-y-auto bg-slate-50/30 dark:bg-slate-900/10 space-y-8">
            <div className="space-y-6">
                <div className="space-y-3">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Code2 className="w-3.5 h-3.5" /> General Info
                    </Label>
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="title" className="text-sm font-semibold">Title</Label>
                            <Input 
                                id="title" 
                                {...register('title', { required: 'Title is required' })} 
                                placeholder="e.g. Auth Middleware"
                                className="bg-white dark:bg-slate-900 border-slate-100 focus-visible:ring-primary/20 rounded-xl"
                            />
                            {errors.title && <p className="text-[10px] text-red-500 font-bold uppercase">{errors.title.message}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="language" className="text-sm font-semibold">Language</Label>
                            <Controller
                                name="language"
                                control={control}
                                rules={{ required: 'Language is required' }}
                                render={({ field }: { field: any }) => (
                                    <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger className="bg-white dark:bg-slate-900 border-slate-100 focus:ring-primary/20 rounded-xl">
                                        <SelectValue placeholder="Select language" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {LANGUAGES.map(lang => (
                                        <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.language && <p className="text-[10px] text-red-500 font-bold uppercase">{errors.language.message}</p>}
                        </div>
                    </div>
                </div>

                <div className="space-y-3 pt-6">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5" /> Organization
                    </Label>
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="tags" className="text-sm font-semibold">Tags</Label>
                            <Input 
                                id="tags" 
                                {...register('tags')} 
                                placeholder="react, hooks, api" 
                                className="bg-white dark:bg-slate-900 border-slate-100 focus-visible:ring-primary/20 rounded-xl"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="description" className="text-sm font-semibold">Description</Label>
                            <Textarea 
                                id="description" 
                                {...register('description')} 
                                placeholder="What does this do?"
                                className="bg-white dark:bg-slate-900 border-slate-100 focus-visible:ring-primary/20 rounded-xl min-h-[100px] resize-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-3 pt-6">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5" /> Visibility
                    </Label>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex flex-col gap-0.5">
                                <Label htmlFor="is_public" className="text-sm font-bold flex items-center gap-1.5">
                                    {/* is_public label text handled below based on state */}
                                    Public Access
                                </Label>
                                <span className="text-[11px] text-slate-400 font-medium leading-tight">
                                    Allow anyone with the link to view this snippet.
                                </span>
                            </div>
                            <Controller
                                name="is_public"
                                control={control}
                                render={({ field }: { field: any }) => (
                                    <Switch id="is_public" checked={field.value} onCheckedChange={field.onChange} className="data-[state=checked]:bg-primary" />
                                )}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </aside>

        {/* Right Column: Code Editor */}
        <main className="flex-1 bg-slate-50 dark:bg-slate-950 relative overflow-hidden flex flex-col p-8 bg-grid-pattern">
            <div className="flex-1 flex flex-col bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
                <div className="h-12 bg-slate-800/50 flex items-center px-6 justify-between border-b border-white/5">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400/50" />
                        <div className="w-3 h-3 rounded-full bg-amber-400/50" />
                        <div className="w-3 h-3 rounded-full bg-green-400/50" />
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        Main.ts
                    </div>
                </div>
                <div className="flex-1 relative">
                    <Textarea 
                      id="code" 
                      {...register('code', { required: 'Code is required' })} 
                      className="absolute inset-0 w-full h-full font-mono text-sm bg-transparent text-slate-200 p-8 focus-visible:ring-0 border-none resize-none leading-relaxed" 
                      placeholder="// Type or paste your code here..."
                    />
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-slate-400">
                <div className="text-[11px] font-medium flex items-center gap-4">
                    <span>Line: {codeValue.split('\n').length}</span>
                    <span>Characters: {codeValue.length}</span>
                </div>
                <div className="text-[11px] font-medium uppercase tracking-widest flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Ready to Publish
                </div>
            </div>
        </main>
      </form>
    </div>
  )
}
