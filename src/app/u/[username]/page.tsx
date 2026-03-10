import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { SnippetCard } from '@/components/dashboard/SnippetCard'
import { Terminal, Globe, Users, Heart, Eye, ArrowLeft, Share2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function PublicProfilePage({ params }: { params: { username: string } }) {
  const supabase = await createClient()
  const { username } = await params

  // Fetch Profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (profileError || !profile) {
    notFound()
  }

  // Fetch their public snippets
  const { data: snippets, error: snippetsError } = await supabase
    .from('snippets')
    .select('*, snippet_tags(tags(id, name))')
    .eq('user_id', profile.id)
    .eq('is_public', true)
    .order('created_at', { ascending: false })

  const mappedSnippets = (snippets || []).map(row => ({
    ...row,
    tags: row.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || []
  }))

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
                <div className="bg-primary rounded-xl p-2 flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
                    <Terminal className="text-white w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">SnippetVault</h1>
            </Link>
            
            <Link href="/dashboard">
                <Button variant="outline" className="rounded-xl font-semibold border-slate-200">
                    Go to Dashboard
                </Button>
            </Link>
        </div>
      </header>

      <main>
         {/* Splash Header */}
         <div className="relative border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 py-16 md:py-24 overflow-hidden bg-grid-pattern">
             <div className="container mx-auto px-4 relative z-10 max-w-5xl">
                <div className="flex flex-col items-center text-center">
                    <div className="relative mb-6">
                        <img 
                            src={profile.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${profile.display_name}`} 
                            alt={profile.display_name} 
                            className="w-32 h-32 rounded-3xl border-4 border-white dark:border-slate-800 shadow-2xl object-cover rotate-3 hover:rotate-0 transition-transform duration-300" 
                        />
                        <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-4 border-white dark:border-slate-900" />
                    </div>
                    
                    <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2 uppercase italic">
                        {profile.display_name}
                    </h1>
                    <p className="text-primary font-bold font-mono text-sm mb-6 flex items-center gap-2">
                        <span className="opacity-50">@</span>{profile.username}
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                        <span className="text-slate-400 font-sans">Joined {format(new Date(profile.created_at), 'MMMM yyyy')}</span>
                    </p>

                    <div className="flex items-center gap-3 mb-10">
                        <Button className="rounded-2xl bg-primary hover:bg-primary/90 text-white px-8 h-12 font-bold shadow-xl shadow-primary/20 transition-all hover:scale-105">
                            Follow
                        </Button>
                        <Button variant="outline" size="icon" className="rounded-2xl h-12 w-12 border-slate-200">
                            <Share2 className="w-5 h-5" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-8 md:gap-16">
                        <div className="flex flex-col items-center">
                            <span className="text-2xl font-black text-slate-900 dark:text-white">{mappedSnippets.length}</span>
                            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Snippets</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-2xl font-black text-slate-900 dark:text-white">1.2k</span>
                            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Followers</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-2xl font-black text-slate-900 dark:text-white">850</span>
                            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Likes</span>
                        </div>
                    </div>
                </div>
             </div>
         </div>

         {/* Snippets Grid */}
         <div className="container mx-auto px-4 py-20 max-w-6xl">
             <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
                    <Globe className="w-6 h-6 text-primary" />
                    Published Works
                    <span className="bg-slate-100 text-slate-500 text-xs px-2.5 py-1 rounded-lg font-bold">
                        {mappedSnippets.length}
                    </span>
                </h2>
             </div>
             
             {mappedSnippets.length === 0 ? (
                 <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-3xl p-20 text-center flex flex-col items-center">
                     <div className="size-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                        <Users className="w-8 h-8 text-slate-400" />
                     </div>
                     <p className="text-slate-500 font-medium">This creator hasn't published any public snippets yet.</p>
                 </div>
             ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                     {mappedSnippets.map((snippet: any) => (
                         <div key={snippet.id} className="relative group/wrapper h-full">
                             <SnippetCard snippet={snippet} />
                             <Link href={`/s/${snippet.id}`} className="absolute inset-0 z-20" aria-label={`View ${snippet.title}`}></Link>
                         </div>
                     ))}
                 </div>
             )}
         </div>
      </main>
    </div>
  )
}
