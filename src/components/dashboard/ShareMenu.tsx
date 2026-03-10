'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Check, Copy, Link as LinkIcon, Share2, Loader2, X, UserPlus, Trash2, Image as ImageIcon, Lock, Globe } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { toPng } from 'html-to-image'

export function ShareMenu({ snippetId, isPublic, title }: { snippetId: string, isPublic: boolean, title: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)
  const queryClient = useQueryClient()

  const snippetUrl = typeof window !== 'undefined' ? `${window.location.origin}/s/${snippetId}` : `/s/${snippetId}`

  const { data: shares, isLoading: loadingShares } = useQuery({
    queryKey: ['snippet-shares', snippetId],
    queryFn: () => api.getShares(snippetId),
    enabled: isOpen && !isPublic,
  })

  const shareMutation = useMutation({
    mutationFn: (userEmail: string) => api.addShare(snippetId, userEmail),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['snippet-shares', snippetId] })
      setEmail('')
      toast.success('Snippet shared successfully')
    },
    onError: (err: Error) => toast.error('Failed to share: ' + err.message)
  })

  const revokeMutation = useMutation({
    mutationFn: (shareId: string) => api.removeShare(shareId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['snippet-shares', snippetId] })
      toast.success('Access revoked')
    },
    onError: (err: Error) => toast.error('Failed to revoke access: ' + err.message)
  })

  const visibilityMutation = useMutation({
    mutationFn: (newPublicState: boolean) => api.updateSnippet(snippetId, { is_public: newPublicState }, []),
    onSuccess: (_, newPublicState) => {
      queryClient.invalidateQueries({ queryKey: ['snippet', snippetId] })
      queryClient.invalidateQueries({ queryKey: ['snippets'] })
      toast.success(`Snippet is now ${newPublicState ? 'public' : 'private'}`)
    },
    onError: (err: Error) => toast.error('Failed to update visibility: ' + err.message)
  })

  const handleCopyLink = () => {
    navigator.clipboard.writeText(snippetUrl)
    setCopiedLink(true)
    toast.success('Link copied to clipboard')
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleExportImage = async () => {
    const el = document.getElementById('snippet-code-export')
    if (!el) return
    try {
      const dataUrl = await toPng(el, { backgroundColor: '#0b0e14', style: { padding: '24px' } })
      const link = document.createElement('a')
      link.download = `${title || 'snippet'}.png`
      link.href = dataUrl
      link.click()
      toast.success('Image exported successfully')
    } catch {
      toast.error('Failed to export image')
    }
  }

  // Generates initials from email for avatars
  const getInitials = (emailStr: string) => {
    const parts = emailStr.split('@')[0].split(/[._-]/)
    return parts.slice(0, 2).map(p => p[0]?.toUpperCase() || '').join('')
  }

  return (
    <>
      <Button 
        variant="ghost" 
        size="sm" 
        className="h-8 rounded-lg text-slate-500 hover:text-primary hover:bg-primary/5 font-bold text-xs gap-2" 
        onClick={() => setIsOpen(true)}
      >
        <Share2 className="w-3.5 h-3.5" /> Share
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border-slate-100 dark:border-slate-800 p-0 overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-7 pt-7 pb-0">
            <DialogTitle className="flex items-center gap-3 text-xl font-extrabold">
              <Share2 className="w-5 h-5 text-primary" />
              Share Snippet
            </DialogTitle>
          </DialogHeader>

          <div className="px-7 pb-7 pt-6 space-y-6">

            {/* PUBLIC URL section */}
            <div className={`space-y-3 p-4 rounded-2xl border transition-all ${isPublic ? 'bg-green-500/[0.03] border-green-500/10' : 'bg-slate-500/[0.03] border-slate-500/10'}`}>
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Public Link</Label>
                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border ${isPublic ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'}`}>
                  {isPublic ? 'Public' : 'Private'}
                </span>
              </div>

              {!isPublic ? (
                <div className="flex flex-col gap-3">
                    <div className="h-11 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center px-4 gap-3 text-slate-400">
                        <Lock className="w-4 h-4" />
                        <span className="text-xs font-medium italic">Link sharing is restricted for private snippets</span>
                    </div>
                    <Button 
                        onClick={() => visibilityMutation.mutate(true)}
                        disabled={visibilityMutation.isPending}
                        className="h-10 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900 text-white font-bold gap-2 shadow-sm transition-all"
                    >
                        {visibilityMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                        Make Public to Enable Sharing
                    </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                    <div className="flex-1 relative group">
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-300 group-focus-within:text-primary transition-colors">
                            <LinkIcon className="w-4 h-4" />
                        </div>
                        <Input 
                            readOnly 
                            value={snippetUrl} 
                            className="h-11 text-xs font-mono bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 rounded-xl pr-10 text-slate-500 focus-visible:ring-primary/20" 
                        />
                    </div>
                    <Button 
                        onClick={handleCopyLink} 
                        className="h-11 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold gap-2 px-5 shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        Copy
                    </Button>
                </div>
              )}
              
              <p className="text-[11px] text-slate-400 font-medium px-1">
                {isPublic 
                  ? 'Anyone with this link can view your code instantly.'
                  : 'Visibility must be set to public before you can share a link.'}
              </p>
            </div>

            {/* SHARE WITH TEAM section */}
            <div className="space-y-3">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Share with Team</Label>
              <div className="flex items-center gap-2">
                <Input 
                  type="email" 
                  placeholder="colleague@company.com" 
                  className="h-11 text-sm bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 rounded-xl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && email) shareMutation.mutate(email)
                  }}
                />
                <Button 
                  className="h-11 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white font-bold gap-2 px-5" 
                  disabled={!email || shareMutation.isPending} 
                  onClick={() => shareMutation.mutate(email)}
                >
                  {shareMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  Add
                </Button>
              </div>

              {/* Shared users list */}
              <div className="space-y-1 max-h-[160px] overflow-y-auto">
                {loadingShares ? (
                  <div className="flex items-center justify-center p-6">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : shares && shares.length > 0 ? (
                  shares.map((share: any) => (
                    <div key={share.id} className="flex items-center justify-between group py-3 px-1">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[11px] font-bold text-slate-500 dark:text-slate-300">
                          {getInitials(share.profiles?.email || 'U')}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{share.profiles?.email || 'Unknown'}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{share.profiles?.display_name === share.profiles?.email ? 'Viewer' : (share.profiles?.display_name || 'Viewer')}</span>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50"
                        onClick={() => revokeMutation.mutate(share.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))
                ) : !isPublic ? (
                  <p className="text-xs text-slate-400 italic text-center py-4">Not shared with anyone yet.</p>
                ) : null}
              </div>
            </div>

            {/* EXPORT OPTIONS section */}
            <div className="space-y-3">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Export Options</Label>
              <Button 
                variant="outline" 
                className="w-full h-12 rounded-xl border-slate-100 dark:border-slate-700 font-semibold gap-3 hover:bg-slate-50 justify-center"
                onClick={handleExportImage}
              >
                <ImageIcon className="w-4 h-4 text-primary" />
                Export as High-Res Image
              </Button>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-primary/50 font-medium">Settings saved automatically</span>
              <Button 
                variant="ghost" 
                className="font-bold text-sm text-slate-900 dark:text-white hover:bg-transparent"
                onClick={() => setIsOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
