import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { SyntaxHighlighter } from '@/components/dashboard/SyntaxHighlighter'
import { Copy, Terminal, Eye } from 'lucide-react'
import Link from 'next/link'

export default async function PublicSnippetPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  
  // Await the params before using them as per Next.js 15+ constraints
  const { id } = await params

  const { data: snippet, error } = await supabase
    .from('snippets')
    .select('*, profiles!user_id(username, display_name, avatar_url), snippet_tags(tags(id, name))')
    .eq('id', id)
    .single()

  if (error || !snippet) {
    notFound()
  }

  // Increment view count via RPC
  await supabase.rpc('increment_view_count', { snippet_id_param: id })

  // If private, check if current user is owner or shared
  if (!snippet.is_public) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) notFound()
      
      if (user.id !== snippet.user_id) {
          // check shares
          const { data: share } = await supabase
            .from('snippet_shares')
            .select('id')
            .eq('snippet_id', id)
            .eq('shared_with', user.id)
            .single()
            
          if (!share) notFound()
      }
  }

  const tags = snippet.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || []

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
                <div className="bg-primary rounded-lg p-1.5 flex items-center justify-center">
                    <Terminal className="text-white w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold tracking-tight">SnippetVault</h1>
            </Link>
            
            {snippet.profiles?.username && (
                <Link href={`/u/${snippet.profiles.username}`} className="text-sm text-slate-500 hover:text-primary transition-colors flex items-center gap-2">
                    <img 
                        src={snippet.profiles.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${snippet.profiles.display_name}`} 
                        alt="Avatar" 
                        className="w-6 h-6 rounded-full border border-slate-200 dark:border-slate-700" 
                    />
                    {snippet.profiles.display_name}
                </Link>
            )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
         <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
             
             <div className="p-6 md:p-8 border-b border-slate-200 dark:border-slate-800">
                 <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                     <div>
                        <h1 className="text-3xl font-bold mb-2">{snippet.title}</h1>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <span className="uppercase tracking-widest font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                {snippet.language}
                            </span>
                            <span>•</span>
                            <span>{format(new Date(snippet.created_at), 'MMMM dd, yyyy')}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                                <Eye className="w-3.5 h-3.5" /> {(snippet.view_count || 0) + 1} views
                            </span>
                        </div>
                     </div>
                 </div>

                 {snippet.description && (
                     <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mt-4">
                         {snippet.description}
                     </p>
                 )}

                 {tags.length > 0 && (
                     <div className="flex flex-wrap gap-2 mt-6">
                         {tags.map((tag: string) => (
                             <span key={tag} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full text-xs font-medium">
                                 {tag}
                             </span>
                         ))}
                     </div>
                 )}
             </div>

             <div className="bg-[#0d1117] relative">
                 <div className="absolute top-4 right-4 z-10">
                     {/* Client-side copy button would go here ideally, but since this is a server component, we'll keep it simple or implement a micro client component. */}
                 </div>
                 <div className="p-6 md:p-8 overflow-x-auto text-sm">
                     <SyntaxHighlighter code={snippet.code} language={snippet.language} />
                 </div>
             </div>
         </div>
      </main>
    </div>
  )
}
