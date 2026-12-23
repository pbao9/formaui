"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

import { useClickOutside } from "./use-click-outside"

export default function UseClickOutsideDemo() {
  const [open, setOpen] = React.useState(false)
  const [dismissCount, setDismissCount] = React.useState(0)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)

  useClickOutside(
    [triggerRef, panelRef],
    () => {
      setOpen(false)
      setDismissCount((count) => count + 1)
    },
    { enabled: open }
  )

  return (
    <div className="relative flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        <Button
          ref={triggerRef}
          variant="secondary"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close popover" : "Open popover"}
        </Button>
        <span className="text-xs text-muted-foreground">
          Outside dismissals: {dismissCount}
        </span>
      </div>

      {open ? (
        <div
          ref={panelRef}
          className="w-72 rounded-xl border bg-card p-4 text-sm shadow-sm"
        >
          <p className="font-medium text-foreground">Click anywhere outside</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Clicking inside this panel or on the toggle button will not trigger
            an outside dismissal.
          </p>
        </div>
      ) : null}
    </div>
  )
}
