"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { useHotkeys } from "./use-hotkeys"

export default function UseHotkeysDemo() {
  const [lastAction, setLastAction] = React.useState("Press a shortcut to trigger")
  const [ignoreInputs, setIgnoreInputs] = React.useState(true)
  const [commandOpen, setCommandOpen] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)

  useHotkeys(
    {
      "mod+k": () => {
        setCommandOpen((open) => !open)
        setLastAction("Toggled quick command (mod+k)")
      },
      "shift+p": () => {
        setPinned((value) => !value)
        setLastAction("Toggled pin state (shift+p)")
      },
      escape: () => {
        setCommandOpen(false)
        setLastAction("Closed panel (escape)")
      },
    },
    { ignoreInputs }
  )

  return (
    <div className="w-full max-w-md space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-1 font-mono">
            ⌘/Ctrl + K
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-1 font-mono">
            Shift + P
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-1 font-mono">
            Esc
          </span>
        </div>
        <Button
          variant="secondary"
          size="xs"
          onClick={() => setIgnoreInputs((value) => !value)}
        >
          ignoreInputs: {ignoreInputs ? "on" : "off"}
        </Button>
      </div>

      <div className="space-y-2 rounded-lg bg-muted/50 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Command palette</span>
          <span className="font-medium text-foreground">
            {commandOpen ? "Open" : "Closed"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Pinned</span>
          <span className="font-medium text-foreground">
            {pinned ? "Yes" : "No"}
          </span>
        </div>
        <div className="border-t pt-2 text-muted-foreground">{lastAction}</div>
      </div>

      <Input
        placeholder="Focus here to test ignoreInputs..."
        aria-label="Test input for ignoreInputs"
      />
    </div>
  )
}
