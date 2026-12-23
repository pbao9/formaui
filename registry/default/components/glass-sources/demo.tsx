"use client"

import * as React from "react"

import { GlassInlineCitation, GlassSources, type GlassSourceItem } from "./glass-sources"

const sources: GlassSourceItem[] = [
  {
    id: "src-1",
    title: "shadcn/ui AI Elements — Chat",
    url: "https://ui.shadcn.com/docs/ai-elements/base/chat",
    excerpt: "Message Scroller anchors the user's prompt near the top while the assistant response streams underneath.",
  },
  {
    id: "src-2",
    title: "MDN — CSS backdrop-filter",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter",
    excerpt: "Applies graphical effects such as blurring or color shifting to the area behind an element.",
  },
  {
    id: "src-3",
    title: "Forma UI Glass Surface Tokens",
    url: "https://github.com/pbao9/formaui",
    excerpt: "Glass panels fall back to opaque --glass-solid when prefers-reduced-transparency is enabled.",
  },
]

export default function GlassSourcesDemo() {
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="glass rounded-2xl p-4 text-sm leading-7 text-foreground">
        The thread anchors each user turn at the top of the viewport
        <GlassInlineCitation index={1} source={sources[0]} />
        while frosted glass panels blur the ambient layer behind them
        <GlassInlineCitation index={2} source={sources[1]} />
        and degrade cleanly when reduced transparency is enabled
        <GlassInlineCitation index={3} source={sources[2]} />.
      </div>
      <GlassSources sources={sources} defaultOpen />
    </div>
  )
}
