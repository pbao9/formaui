import Link from "next/link"

import { Logo } from "@/components/layout/logo"
import { mainNavigation, site } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-5 py-12 text-sm text-muted-foreground sm:px-8">
      <span className="text-foreground">
        <Logo />
      </span>
      <p className="mr-auto">MIT licensed. Built on shadcn/ui, Radix and Motion.</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {mainNavigation.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="hover:text-foreground">
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <a href={site.github} className="hover:text-foreground">
            GitHub
          </a>
        </li>
      </ul>
    </footer>
  )
}
