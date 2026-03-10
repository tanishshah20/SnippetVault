import { create } from 'zustand'

interface UIState {
  searchQuery: string
  setSearchQuery: (query: string) => void

  selectedTags: string[]
  toggleTag: (tag: string) => void
  clearTags: () => void

  selectedLanguages: string[]
  toggleLanguage: (language: string) => void
  clearLanguages: () => void

  activeSnippetId: string | null
  setActiveSnippetId: (id: string | null) => void

  isShareMenuOpen: boolean
  setIsShareMenuOpen: (isOpen: boolean) => void

  isSnippetFormOpen: boolean
  setIsSnippetFormOpen: (isOpen: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  selectedTags: [],
  toggleTag: (tag) => set((state) => ({
    selectedTags: state.selectedTags.includes(tag)
      ? state.selectedTags.filter(t => t !== tag)
      : [...state.selectedTags, tag]
  })),
  clearTags: () => set({ selectedTags: [] }),

  selectedLanguages: [],
  toggleLanguage: (language) => set((state) => ({
    selectedLanguages: state.selectedLanguages.includes(language)
      ? state.selectedLanguages.filter(l => l !== language)
      : [...state.selectedLanguages, language]
  })),
  clearLanguages: () => set({ selectedLanguages: [] }),

  activeSnippetId: null,
  setActiveSnippetId: (id) => set({ activeSnippetId: id }),

  isShareMenuOpen: false,
  setIsShareMenuOpen: (isOpen) => set({ isShareMenuOpen: isOpen }),

  isSnippetFormOpen: false,
  setIsSnippetFormOpen: (isOpen) => set({ isSnippetFormOpen: isOpen }),
}))
