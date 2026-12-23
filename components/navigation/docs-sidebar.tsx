"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavigationSection } from "@/lib/navigation"

export function DocsSidebar({ sections }: { sections: NavigationSection[] }) {
  const pathname = usePathname()
  const current = sections
    .flatMap((section) => section.links)
    .find((link) => link.href === pathname)

  const listRef = React.useRef<HTMLDivElement>(null)
  const pillRef = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const list = listRef.current
    const pill = pillRef.current
    const nav = list?.parentElement
    if (!list || !pill || !nav) return

    const place = () => {
      const link = list.querySelector<HTMLElement>("[aria-current=page]")
      pill.style.opacity = link ? "1" : "0"
      if (!link?.offsetHeight) return
      pill.style.height = `${link.offsetHeight}px`
      pill.style.transform = `translateY(${link.offsetTop}px)`
      void pill.offsetHeight
      pill.dataset.ready = ""
    }

    const reveal = (behavior: ScrollBehavior) => {
      const link = list.querySelector<HTMLElement>("[aria-current=page]")
      if (!link?.offsetHeight) return
      const top = list.offsetTop + link.offsetTop
      const hidden =
        top < nav.scrollTop || top + link.offsetHeight > nav.scrollTop + nav.clientHeight
      if (hidden) nav.scrollTo({ top: top - nav.clientHeight / 2, behavior })
    }

    const still =
      !("ready" in pill.dataset) || matchMedia("(prefers-reduced-motion: reduce)").matches
    place()
    reveal(still ? "instant" : "smooth")

    const observer = new ResizeObserver(place)
    observer.observe(list)
    return () => observer.disconnect()
  }, [pathname])

  const renderList = (sliding: boolean) => (
    <div ref={sliding ? listRef : undefined} className="relative space-y-7">
      {sliding && (
        <span
          ref={pillRef}
          aria-hidden
          className="absolute inset-x-0 top-0 rounded-lg bg-primary/10 opacity-0 data-ready:transition-[transform,height,opacity] data-ready:duration-450 data-ready:ease-[cubic-bezier(0.32,0.72,0,1)]"
        />
      )}
      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="mb-1.5 px-4 text-sm font-semibold">{section.title}</h2>
          <ul>
            {section.links.map((link) => {
              const active = link.href === pathname
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block rounded-lg px-4 py-1.5 text-[0.9375rem] text-muted-foreground outline-none transition-colors duration-200 hover:bg-foreground/5 hover:text-foreground focus-visible:bg-foreground/12 focus-visible:text-foreground",
                      active &&
                        "font-medium text-primary hover:bg-transparent hover:text-primary focus-visible:bg-primary/12 focus-visible:text-primary",
                      active && !sliding && "bg-primary/10 hover:bg-primary/10"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )

  return (
    <>
      <details key={pathname} className="group mb-8 rounded-xl border bg-card lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium">
          {current?.label ?? "Browse the docs"}
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <nav aria-label="Documentation" className="border-t px-1 py-4">
          {renderList(false)}
        </nav>
      </details>
      <nav
        aria-label="Documentation"
        className="sticky top-20 -mr-4 -ml-5 hidden max-h-[calc(100dvh-5rem)] overflow-y-auto py-8 pr-2 pl-1 lg:block"
      >
        {renderList(true)}
      </nav>
    </>
  )
}
