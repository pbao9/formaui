"use client"

import * as React from "react"
import { Brush, Layers, Share } from "lucide-react"

import { GlassTour } from "./glass-tour"

const tools = [
  { id: "tour-brush", label: "Brush", icon: Brush },
  { id: "tour-layers", label: "Layers", icon: Layers },
  { id: "tour-share", label: "Share", icon: Share },
]

export default function GlassTourDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="glass flex gap-1 rounded-full p-1.5">
        {tools.map((tool) => (
          <button
            key={tool.id}
            id={tool.id}
            type="button"
            aria-label={tool.label}
            className="glass-hover grid size-12 place-items-center rounded-full"
          >
            <tool.icon className="size-5" />
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="glass h-11 rounded-full px-5 text-sm font-medium"
      >
        Start tour
      </button>
      <GlassTour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            target: "#tour-brush",
            title: "Pick a brush",
            description: "Hold it down to change the size and texture.",
          },
          {
            target: "#tour-layers",
            title: "Work in layers",
            description: "Drag to reorder, or tap twice to rename.",
          },
          {
            target: "#tour-share",
            title: "Share a copy",
            description: "People with the link can comment, but not draw.",
          },
        ]}
      />
    </div>
  )
}
