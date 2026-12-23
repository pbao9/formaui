import { DocsSidebar } from "@/components/navigation/docs-sidebar"
import { docsNavigation } from "@/lib/navigation"

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-12 lg:pt-0">
      <DocsSidebar sections={docsNavigation} />
      {children}
    </div>
  )
}
