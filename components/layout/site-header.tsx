"use client"

import * as React from "react"
import { BookOpen, Component, LayoutTemplate, Search } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { GitHubIcon } from "@/components/layout/github-icon"
import { Logo } from "@/components/layout/logo"
import { ThemeSwitcher } from "@/components/layout/theme-switcher"
import { mainNavigation, site } from "@/lib/site"
import { GlassCommandMenu } from "@/registry/default/components/glass-command-menu/glass-command-menu"
import { GlassNavigation } from "@/registry/default/components/glass-navigation/glass-navigation"

export type SearchEntry = {
  title: string
  description?: string
  href: string
  section: string
}

export function SiteHeader({ entries }: { entries: SearchEntry[] }) {
  const [searchOpen, setSearchOpen] = React.useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const reducedMotion = useReducedMotion()

  const activeHref = pathname.startsWith("/docs/components")
    ? "/components"
    : mainNavigation.find((item) => pathname.startsWith(item.href))?.href

  const groups = React.useMemo(
    () =>
      [...new Set(entries.map((entry) => entry.section))].map((section) => ({
        heading: section,
        items: entries
          .filter((entry) => entry.section === section)
          .map((entry) => ({
            id: entry.href,
            label: entry.title,
            description: entry.description,
            keywords: [section],
            icon: entry.href.startsWith("/docs/components") ? (
              <Component />
            ) : entry.href.startsWith("/blocks") ? (
              <LayoutTemplate />
            ) : (
              <BookOpen />
            ),
          })),
      })),
    [entries]
  )

  return (
    <header className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <motion.div
        className="pointer-events-auto mx-auto max-w-6xl"
        initial={reducedMotion ? false : { y: -72 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 28 }}
      >
        <GlassNavigation
          items={mainNavigation}
          activeHref={activeHref}
          linkComponent={Link}
          brand={
            <Link href="/" aria-label={`${site.name} home`} className="shrink-0 rounded-md">
              <Logo />
            </Link>
          }
          actions={
            <>
              <button
                type="button"
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
                className="glass-hover flex h-10 items-center gap-2 rounded-full px-3 text-sm lg:bg-foreground/7"
              >
                <Search className="size-4.5 lg:size-4" aria-hidden />
                <span className="hidden pr-4 lg:inline">Search</span>
                <kbd className="hidden font-sans text-xs lg:inline">⌘K</kbd>
              </button>
              <a
                href={site.github}
                aria-label="Forma UI on GitHub"
                className="glass-hover hidden size-10 place-items-center rounded-full sm:grid"
              >
                <GitHubIcon className="size-4.5" />
              </a>
              <ThemeSwitcher />
            </>
          }
        />
      </motion.div>
      <GlassCommandMenu
        open={searchOpen}
        onOpenChange={setSearchOpen}
        groups={groups}
        label="Search Forma UI"
        placeholder="Search components, blocks and guides"
        onSelect={(item) => router.push(item.id)}
      />
    </header>
  )
}
