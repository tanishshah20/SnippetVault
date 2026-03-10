-- Fix infinite recursion in RLS policies
-- Root cause: snippets SELECT → snippet_shares SELECT → snippets SELECT = infinite loop

-- Step 1: Create a SECURITY DEFINER helper function that bypasses RLS 
-- This allows checking snippet_shares without triggering the snippet_shares RLS policy
CREATE OR REPLACE FUNCTION public.is_snippet_shared_with(p_snippet_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.snippet_shares 
    WHERE snippet_id = p_snippet_id AND shared_with = p_user_id
  );
$$;

-- Helper: check if user owns a snippet (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_snippet_owner(p_snippet_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.snippets 
    WHERE id = p_snippet_id AND user_id = p_user_id
  );
$$;

-- Step 2: Drop ALL existing policies on affected tables
DROP POLICY IF EXISTS "Snippets are viewable by owner, public, or shared with." ON snippets;
DROP POLICY IF EXISTS "Users can insert their own snippets." ON snippets;
DROP POLICY IF EXISTS "Users can update their own snippets." ON snippets;
DROP POLICY IF EXISTS "Users can delete their own snippets." ON snippets;

DROP POLICY IF EXISTS "Snippet tags are viewable if snippet is viewable." ON snippet_tags;
DROP POLICY IF EXISTS "Snippet tags are viewable by everyone." ON snippet_tags;
DROP POLICY IF EXISTS "Users can insert tags for their snippets." ON snippet_tags;
DROP POLICY IF EXISTS "Users can delete tags for their snippets." ON snippet_tags;

DROP POLICY IF EXISTS "Snippet owner can view shares." ON snippet_shares;
DROP POLICY IF EXISTS "Snippet owner can insert shares." ON snippet_shares;
DROP POLICY IF EXISTS "Snippet owner can delete shares." ON snippet_shares;

-- Step 3: Recreate snippets policies using SECURITY DEFINER function for shares check
CREATE POLICY "Snippets are viewable by owner, public, or shared with."
ON snippets FOR SELECT
USING (
  is_public = true
  OR user_id = auth.uid()
  OR public.is_snippet_shared_with(id, auth.uid())
);

CREATE POLICY "Users can insert their own snippets."
ON snippets FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own snippets."
ON snippets FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own snippets."
ON snippets FOR DELETE USING (user_id = auth.uid());

-- Step 4: Recreate snippet_tags policies (make SELECT open, use SECURITY DEFINER for write checks)
CREATE POLICY "Snippet tags are viewable by everyone."
ON snippet_tags FOR SELECT
USING (true);

CREATE POLICY "Users can insert tags for their snippets."
ON snippet_tags FOR INSERT
WITH CHECK (public.is_snippet_owner(snippet_id, auth.uid()));

CREATE POLICY "Users can delete tags for their snippets."
ON snippet_tags FOR DELETE
USING (public.is_snippet_owner(snippet_id, auth.uid()));

-- Step 5: Recreate snippet_shares policies using SECURITY DEFINER function
CREATE POLICY "Snippet owner can view shares."
ON snippet_shares FOR SELECT
USING (
  public.is_snippet_owner(snippet_id, auth.uid())
  OR shared_with = auth.uid()
);

CREATE POLICY "Snippet owner can insert shares."
ON snippet_shares FOR INSERT
WITH CHECK (public.is_snippet_owner(snippet_id, auth.uid()));

CREATE POLICY "Snippet owner can delete shares."
ON snippet_shares FOR DELETE
USING (public.is_snippet_owner(snippet_id, auth.uid()));
