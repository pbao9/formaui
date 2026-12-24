"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

export type DesignmeStyle = "soft" | "blueprint" | "studio"

export function DesignmeStage({
  children,
  defaultStyle = "soft",
}: {
  children: React.ReactNode
  defaultStyle?: DesignmeStyle
}) {
  const [style, setStyle] = React.useState<DesignmeStyle>(defaultStyle)
  const [runKey, setRunKey] = React.useState(0)

  return (
    <div className="mx-auto w-full max-w-2xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setRunKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
        >
          <RotateCcw className="size-3" />
          Replay
        </button>

        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-0.5">
          {(["soft", "blueprint", "studio"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStyle(item)}
              className={
                style === item
                  ? "rounded-md bg-foreground px-2.5 py-1 text-xs font-medium capitalize text-background"
                  : "rounded-md px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div
        key={runKey}
        data-style={style === "blueprint" ? undefined : style}
        className="w-full"
      >
        {children}
      </div>
    </div>
  )
}
