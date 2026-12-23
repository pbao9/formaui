"use client"

import * as React from "react"
import { cn } from "cn"

export type TocEntry = { title: React.ReactNode; url: string; depth: number }

export function TableOfContents({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = React.useState<string>()

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (records) => {
        const visible = records.find((record) => record.isIntersecting)
        if (visible) setActive(`#${visible.target.id}`)
      },
      { rootMargin: "-15% 0px -70% 0px" }
    )
    entries.forEach(({ url }) => {
      const heading = document.getElementById(decodeURIComponent(url.slice(1)))
      if (heading) observer.observe(heading)
    })
    return () => observer.disconnect()
  }, [entries])

  if (!entries.length) return null

  return (
    <nav aria-label="On this page" className="sticky top-20 hidden py-8 text-sm xl:block">
      <h2 className="mb-2 font-semibold">On this page</h2>
      <ul>
        {entries.map((entry) => (
          <li key={entry.url}>
            <a
              href={entry.url}
              className={cn(
                "block py-1 text-muted-foreground transition-colors hover:text-foreground",
                entry.depth > 2 && "pl-3",
                active === entry.url && "text-primary hover:text-primary"
              )}
            >
              {entry.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
