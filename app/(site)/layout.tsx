import { ThemeProvider } from "next-themes"

import { MotionPreferences } from "@/components/layout/motion-preferences"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader, type SearchEntry } from "@/components/layout/site-header"
import { docsNavigation } from "@/lib/navigation"
import { blockCategories, blocks, itemHref } from "@/lib/registry"
import { source } from "@/lib/source"
import { GlassNotificationProvider } from "@/registry/default/components/glass-notification/glass-notification"

const pageEntries: SearchEntry[] = docsNavigation.flatMap((section) =>
  section.links.flatMap((link) => {
    const page = source.getPages().find((candidate) => candidate.url === link.href)
    return page
      ? [
          {
            title: page.data.title,
            description: page.data.description,
            href: page.url,
            section: section.title,
          },
        ]
      : []
  })
)

const blockEntries: SearchEntry[] = blocks.map((block) => ({
  title: block.title,
  description: block.description,
  href: itemHref(block.name),
  section: `${blockCategories.find(({ id }) => id === block.categories[0])?.title} blocks`,
}))

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionPreferences>
        <GlassNotificationProvider>
          <a
            href="#content"
            className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
          >
            Skip to content
          </a>
          <SiteHeader entries={[...pageEntries, ...blockEntries]} />
          <main id="content" className="min-h-[70vh]">
            {children}
          </main>
          <SiteFooter />
        </GlassNotificationProvider>
      </MotionPreferences>
    </ThemeProvider>
  )
}
