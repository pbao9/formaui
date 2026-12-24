"use client"

import * as React from "react"
import { cn } from "cn"

import { MarketingNavbar, type MarketingNavbarProps } from "@/components/forma-ui/marketing-navbar"

export type NotchNavbarProps = Omit<MarketingNavbarProps, "variant"> & {
  scrollOffset?: number
}

const height = 64
const radius = 22

function notchOutline(width: number, bottom: number) {
  const r = radius
  return `M 0 0 A ${r} ${r} 0 0 1 ${r} ${r} V ${bottom - r} A ${r} ${r} 0 0 0 ${r * 2} ${bottom} H ${width - r * 2} A ${r} ${r} 0 0 0 ${width - r} ${bottom - r} V ${r} A ${r} ${r} 0 0 1 ${width} 0`
}

function subscribeToScroll(onChange: () => void) {
  addEventListener("scroll", onChange, { passive: true })
  return () => removeEventListener("scroll", onChange)
}

function NotchSurface({ visible }: { visible: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => setWidth(element.offsetWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const fade = cn(
    "pointer-events-none absolute inset-0 transition-opacity duration-400 motion-reduce:transition-none",
    visible && width > 0 ? "opacity-100" : "opacity-0"
  )

  return (
    <>
      <div
        ref={ref}
        aria-hidden
        className={cn("glass", fade)}
        style={{ clipPath: `path("${notchOutline(width, height)} Z")` }}
      />
      <svg
        aria-hidden
        fill="none"
        className={cn(
          "size-full overflow-visible text-foreground/15 drop-shadow-[0_10px_24px_rgb(0_0_0/0.12)]",
          fade
        )}
      >
        <path d={notchOutline(width, height - 0.5)} stroke="currentColor" />
      </svg>
    </>
  )
}

export function NotchNavbar({ scrollOffset = 24, className, ...props }: NotchNavbarProps) {
  const scrolled = React.useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > scrollOffset,
    () => false
  )

  return (
    <div
      data-slot="notch-navbar"
      data-scrolled={scrolled || undefined}
      className={cn("pointer-events-none fixed inset-x-0 top-0 z-40", className)}
    >
      <div
        className={cn(
          "pointer-events-auto relative mx-auto transition-[max-width,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          scrolled
            ? "max-w-[min(73.75rem,calc(100%-0.75rem))] px-8 sm:px-11"
            : "max-w-[min(90rem,100%)] px-4 sm:px-8"
        )}
      >
        <NotchSurface visible={scrolled} />
        <MarketingNavbar variant="plain" {...props} />
      </div>
    </div>
  )
}
