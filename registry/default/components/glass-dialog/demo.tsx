"use client"

import * as React from "react"

import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "./glass-dialog"

export default function GlassDialogDemo() {
  const [name, setName] = React.useState("Studio Mac")
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="glass rounded-full px-4 py-2 text-sm" aria-live="polite">
        Device name: <strong>{name}</strong>
      </p>
      <GlassDialog open={open} onOpenChange={setOpen}>
        <GlassDialogTrigger className="h-11 rounded-full bg-foreground px-5 text-sm font-medium text-background">
          Rename device
        </GlassDialogTrigger>
        <GlassDialogContent>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setName(String(new FormData(event.currentTarget).get("name")))
              setOpen(false)
            }}
          >
            <GlassDialogTitle>Rename device</GlassDialogTitle>
            <GlassDialogDescription>
              Other people on this network see the new name straight away.
            </GlassDialogDescription>
            <label className="mt-5 block text-sm font-medium">
              Name
              <input
                name="name"
                required
                defaultValue={name}
                className="mt-1.5 h-11 w-full rounded-xl border border-foreground/25 bg-background/70 px-3 text-base"
              />
            </label>
            <GlassDialogFooter>
              <GlassDialogClose className="h-11 rounded-full bg-foreground/10 px-5 text-sm font-medium hover:bg-foreground/15">
                Cancel
              </GlassDialogClose>
              <button
                type="submit"
                className="h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Rename
              </button>
            </GlassDialogFooter>
          </form>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}
