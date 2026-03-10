import { Navbar } from '@/components/dashboard/Navbar'
import { createClient } from '@/lib/supabase/server'

export default async function ExploreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 antialiased">
      <Navbar user={user} profile={profile} />
      {children}
    </div>
  )
}
