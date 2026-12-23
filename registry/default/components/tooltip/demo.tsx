import { Bold, Italic, Link2, Strikethrough } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

const tools = [
  { label: "Bold", shortcut: "⌘B", icon: Bold },
  { label: "Italic", shortcut: "⌘I", icon: Italic },
  { label: "Strikethrough", shortcut: "⇧⌘X", icon: Strikethrough },
  { label: "Add link", shortcut: "⌘K", icon: Link2 },
]

export default function TooltipDemo() {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex gap-1 rounded-xl border bg-card p-1"
    >
      {tools.map(({ label, shortcut, icon: Icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger
            aria-label={label}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-accent"
          >
            <Icon className="size-4" />
          </TooltipTrigger>
          <TooltipContent shortcut={shortcut}>{label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
