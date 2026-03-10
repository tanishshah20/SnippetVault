export interface Profile {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  email?: string
  created_at: string
}

export interface Tag {
  id: string
  name: string
}

export interface Snippet {
  id: string
  user_id: string
  title: string
  language: string
  description: string | null
  code: string
  is_public: boolean
  view_count: number
  created_at: string
  updated_at: string
  profiles?: Partial<Profile> // joined owner data
  tags?: string[] // simplified array of tag names instead of join tables 
  snippet_tags?: { tags: Tag }[] // actual relation shape from supabase
}

export interface SnippetShare {
  id: string
  snippet_id: string
  shared_with: string
  created_at: string
  profiles?: Partial<Profile> // joined recipient
}
