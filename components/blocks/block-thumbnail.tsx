"use client"

import * as React from "react"

import { usePreviewTheme } from "@/components/component-preview/use-preview-theme"

const viewport = { width: 1280, height: 800 }

export function BlockThumbnail({ name }: { name: string }) {
  const stage = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef<HTMLIFrameElement>(null)
  const { applyTheme } = usePreviewTheme(frame)

  React.useEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      element.style.setProperty("--scale", `${entry.contentRect.width / viewport.width}`)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={stage}
      inert
      className="relative aspect-[8/5] overflow-hidden rounded-2xl border bg-muted transition-colors group-hover:border-foreground/30"
    >
      <iframe
        ref={frame}
        src={`/preview/${name}`}
        title=""
        tabIndex={-1}
        loading="lazy"
        onLoad={applyTheme}
        style={viewport}
        className="pointer-events-none absolute top-0 left-0 max-w-none origin-top-left scale-(--scale)"
      />
    </div>
  )
}
