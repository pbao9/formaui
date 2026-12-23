"use client"

import * as React from "react"
import { cn } from "cn"
import { motion } from "motion/react"

export type GlassAnchorLink = { id: string; label: string; depth?: number }

export type GlassAnchorProps = Omit<React.ComponentProps<"nav">, "children"> & {
  links: GlassAnchorLink[]
  containerRef?: React.RefObject<HTMLElement | null>
  offset?: number
}

export function GlassAnchor({
  links,
  containerRef,
  offset = 24,
  className,
  ...props
}: GlassAnchorProps) {
  const layoutId = React.useId()
  const [active, setActive] = React.useState<string | undefined>(links[0]?.id)

  React.useEffect(() => {
    const container = containerRef?.current
    const scroller = container ?? document.documentElement
    const target = container ?? window

    const update = () => {
      const top = container ? container.getBoundingClientRect().top : 0
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      const passed = links.filter(({ id }) => {
        const section = document.getElementById(id)
        return section && section.getBoundingClientRect().top - top <= offset + 1
      })
      const canScroll = scroller.scrollHeight > scroller.clientHeight
      setActive((atEnd && canScroll ? links.at(-1) : (passed.at(-1) ?? links[0]))?.id)
    }

    target.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      target.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [links, containerRef, offset])

  const scrollTo = (id: string) => {
    const section = document.getElementById(id)
    if (!section) return
    const container = containerRef?.current
    const top = container ? container.getBoundingClientRect().top : 0
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    const distance = section.getBoundingClientRect().top - top - offset
    ;(container ?? window).scrollBy({ top: distance, behavior })
  }

  return (
    <nav
      data-slot="glass-anchor"
      aria-label="On this page"
      className={cn("glass w-52 rounded-2xl p-2 text-sm text-foreground", className)}
      {...props}
    >
      <ul>
        {links.map((link) => (
          <li key={link.id}>
            <a
              href={`#${link.id}`}
              aria-current={link.id === active ? "location" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return
                event.preventDefault()
                scrollTo(link.id)
              }}
              style={{ paddingLeft: 14 + (link.depth ?? 0) * 14 }}
              className="relative flex min-h-9 items-center rounded-xl py-1.5 pr-3 aria-[current]:font-semibold"
            >
              {link.id === active && (
                <motion.span
                  layoutId={layoutId}
                  className="absolute inset-0 rounded-xl bg-foreground/10"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <span className="relative">{link.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
