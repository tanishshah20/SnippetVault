import { createBrowserClient } from '@supabase/ssr'
import { Snippet, SnippetShare, Tag } from '@/types'

// Use browser client because these queries run in components
function getClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export const api = {
  // Snippets
  async getSnippets(userId: string): Promise<Snippet[]> {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('snippets')
      .select('*, snippet_tags(tags(id, name))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)

    return (data || []).map(row => ({
      ...row,
      tags: row.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || []
    })) as Snippet[]
  },

  async getSnippet(id: string): Promise<Snippet | null> {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('snippets')
      .select('*, profiles(username, display_name, avatar_url), snippet_tags(tags(id, name))')
      .eq('id', id)
      .single()

    if (error) {
        if (error.code === 'PGRST116') return null // Not found
        throw new Error(error.message)
    }

    return {
      ...data,
      tags: data.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || []
    } as Snippet
  },
  
  // Public user profile
  async getPublicProfile(username: string) {
       const supabase = getClient()
       const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()
        
       if (error) return null
       return data
  },
  
  async getPublicSnippets(userId: string): Promise<Snippet[]> {
       const supabase = getClient()
       const { data, error } = await supabase
        .from('snippets')
        .select('*, snippet_tags(tags(id, name))')
        .eq('user_id', userId)
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        
       if (error) throw new Error(error.message)
       return (data || []).map(row => ({
          ...row,
          tags: row.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || []
        })) as Snippet[]
  },

  async getAllPublicSnippets(): Promise<Snippet[]> {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('snippets')
      .select('*, profiles(username, display_name, avatar_url), snippet_tags(tags(id, name))')
      .eq('is_public', true)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)

    return (data || []).map(row => ({
      ...row,
      tags: row.snippet_tags?.map((st: any) => st.tags?.name).filter(Boolean) || []
    })) as Snippet[]
  },

  // Mutations
  async createSnippet(payload: Partial<Snippet>, tags: string[]) {
    const supabase = getClient()

    // 0. Ensure a profile row exists for this user (guard against missing profiles
    //    which would violate the snippets_user_id_fkey foreign key constraint)
    if (payload.user_id) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const username = (
          user.user_metadata?.display_name
            ? user.user_metadata.display_name.toLowerCase().replace(/\s+/g, '-')
            : user.email?.split('@')[0] ?? user.id
        )
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            username,
            display_name: user.user_metadata?.display_name ?? user.email?.split('@')[0] ?? 'User',
          },
          { onConflict: 'id', ignoreDuplicates: true }
        )
      }
    }

    // 1. Create Snippet
    const { data: snippet, error: snippetError } = await supabase
      .from('snippets')
      .insert({
        title: payload.title,
        language: payload.language,
        description: payload.description,
        code: payload.code,
        is_public: payload.is_public ?? false,
        user_id: payload.user_id,
      })
      .select()
      .single()

    if (snippetError) throw new Error(snippetError.message)

    // 2. Handle Tags
    if (tags && tags.length > 0) {
      for (const tagName of tags) {
        // Find or create tag
        let { data: tagData } = await supabase.from('tags').select('id').eq('name', tagName.toLowerCase()).single()
        
        if (!tagData) {
            const { data: newTag, error: tagErr } = await supabase.from('tags').insert({ name: tagName.toLowerCase() }).select('id').single()
            if (!tagErr && newTag) tagData = newTag
        }

        if (tagData) {
            await supabase.from('snippet_tags').insert({
                snippet_id: snippet.id,
                tag_id: tagData.id
            })
        }
      }
    }
    
    return snippet
  },

  async updateSnippet(id: string, payload: Partial<Snippet>, newTags: string[]) {
      const supabase = getClient()
      const { error } = await supabase.from('snippets').update({
          title: payload.title,
          language: payload.language,
          description: payload.description,
          code: payload.code,
          is_public: payload.is_public,
      }).eq('id', id)
      
      if (error) throw new Error(error.message)
      
      // Update tags simply by deleting existing and recreating
      await supabase.from('snippet_tags').delete().eq('snippet_id', id)
      
      if (newTags && newTags.length > 0) {
          for (const tagName of newTags) {
            let { data: tagData } = await supabase.from('tags').select('id').eq('name', tagName.toLowerCase()).single()
            if (!tagData) {
                const { data: newTag } = await supabase.from('tags').insert({ name: tagName.toLowerCase() }).select('id').single()
                if (newTag) tagData = newTag
            }
            if (tagData) {
                await supabase.from('snippet_tags').insert({ snippet_id: id, tag_id: tagData.id })
            }
          }
      }
  },

  async deleteSnippet(id: string) {
    const supabase = getClient()
    const { error } = await supabase.from('snippets').delete().eq('id', id)
    if (error) throw new Error(error.message)
  },

  // Sharing
  async getShares(snippetId: string): Promise<SnippetShare[]> {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('snippet_shares')
      .select('*, profiles(email, display_name)')
      .eq('snippet_id', snippetId)

    if (error) throw new Error(error.message)
    return data as SnippetShare[]
  },

  async addShare(snippetId: string, email: string) {
    const supabase = getClient()
    
    // Find user by email
    // This requires a secure function or exposing it safely. 
    // In our simplified RLS, we can search profiles if email is added to profiles, 
    // but default auth.users is protected. 
    // Wait: profiles table doesn't have email. Let's assume we can share if we know the user ID,
    // or we add 'email' to 'profiles' table. Since email isn't in profiles schema, we must resolve it.
    throw new Error('Not fully implemented: User lookup by email')
  },

  async removeShare(shareId: string) {
    const supabase = getClient()
    const { error } = await supabase.from('snippet_shares').delete().eq('id', shareId)
    if (error) throw new Error(error.message)
  }
}
