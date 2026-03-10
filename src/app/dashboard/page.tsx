import { SnippetGrid } from '@/components/dashboard/SnippetGrid'
import { SnippetDetailPanel } from '@/components/dashboard/SnippetDetailPanel'

export default function DashboardPage() {
  return (
    <main className="container mx-auto px-4 py-8 flex-1 flex flex-col md:flex-row gap-6 relative">
      <div className="flex-1 max-w-full min-w-0 transition-all duration-300">
        <SnippetGrid />
      </div>
      
      {/* Side Panel for Snippet Details */}
      <SnippetDetailPanel />
    </main>
  )
}
