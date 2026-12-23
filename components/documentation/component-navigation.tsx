import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

import { docsOrder } from "@/lib/navigation"

export function ComponentNavigation({ href }: { href: string }) {
  const index = docsOrder.findIndex((link) => link.href === href)
  const previous = docsOrder[index - 1]
  const next = docsOrder[index + 1]

  return (
    <nav
      aria-label="Previous and next page"
      className="mt-16 flex justify-between gap-4 border-t pt-6"
    >
      {previous && (
        <Link
          href={previous.href}
          rel="prev"
          className="flex items-center gap-1.5 font-medium hover:text-primary"
        >
          <ChevronLeft className="size-4" aria-hidden />
          {previous.label}
        </Link>
      )}
      {next && (
        <Link
          href={next.href}
          rel="next"
          className="ml-auto flex items-center gap-1.5 font-medium hover:text-primary"
        >
          {next.label}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </nav>
  )
}
