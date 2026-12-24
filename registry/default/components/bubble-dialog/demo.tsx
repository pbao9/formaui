"use client"

import * as React from "react"
import { Check, Sparkles } from "lucide-react"

import {
  BubbleDialog,
  BubbleDialogClose,
  BubbleDialogContent,
  BubbleDialogDescription,
  BubbleDialogFooter,
  BubbleDialogIcon,
  BubbleDialogTitle,
  BubbleDialogTrigger,
} from "./bubble-dialog"
import type { BubbleFinish } from "@/components/forma-ui/bubble-surface"

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
const trigger = `h-11 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[scale] active:scale-97 motion-reduce:transition-none ${focus}`
const primary = `h-11 cursor-pointer rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 ${focus}`
const secondary = `h-11 cursor-pointer rounded-full bg-foreground/10 px-5 text-sm font-medium hover:bg-foreground/15 ${focus}`

export default function BubbleDialogDemo() {
  const [finish, setFinish] = React.useState<BubbleFinish>("solid")
  const [inviteOpen, setInviteOpen] = React.useState(false)
  const [invited, setInvited] = React.useState("")

  return (
    <div className="relative isolate flex w-full max-w-xl flex-col items-center gap-8 overflow-hidden rounded-3xl px-6 py-14">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-200 via-sky-100 to-emerald-200 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950"
      />
      <div role="radiogroup" aria-label="Finish" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
        {(["solid", "glass"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="radio"
            aria-checked={finish === item}
            onClick={() => setFinish(item)}
            className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${focus} ${
              finish === item ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item === "solid" ? "Solid" : "Glass"}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <BubbleDialog>
          <BubbleDialogTrigger className={trigger}>Bubble</BubbleDialogTrigger>
          <BubbleDialogContent effect="bubble" finish={finish}>
            <BubbleDialogIcon>
              <Sparkles />
            </BubbleDialogIcon>
            <BubbleDialogTitle>Shared boards are here</BubbleDialogTitle>
            <BubbleDialogDescription>
              Collect routes, notes and photos in one place, then invite the people coming with you.
            </BubbleDialogDescription>
            <BubbleDialogFooter>
              <BubbleDialogClose className={secondary}>Later</BubbleDialogClose>
              <BubbleDialogClose className={primary}>Create a board</BubbleDialogClose>
            </BubbleDialogFooter>
          </BubbleDialogContent>
        </BubbleDialog>

        <BubbleDialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <BubbleDialogTrigger className={trigger}>Gooey</BubbleDialogTrigger>
          <BubbleDialogContent effect="gooey">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setInvited(String(new FormData(event.currentTarget).get("email")))
                setInviteOpen(false)
              }}
            >
              <BubbleDialogTitle>Invite someone</BubbleDialogTitle>
              <BubbleDialogDescription>They can view and edit this board.</BubbleDialogDescription>
              <label className="mt-5 block text-sm font-medium">
                Email
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="mai@example.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3 text-base outline-none focus:border-ring"
                />
              </label>
              <BubbleDialogFooter>
                <BubbleDialogClose className={secondary}>Cancel</BubbleDialogClose>
                <button type="submit" className={primary}>
                  Send invite
                </button>
              </BubbleDialogFooter>
            </form>
          </BubbleDialogContent>
        </BubbleDialog>

        <BubbleDialog>
          <BubbleDialogTrigger className={trigger}>Jelly</BubbleDialogTrigger>
          <BubbleDialogContent effect="jelly" finish={finish} showClose={false} className="max-w-xs text-center">
            <BubbleDialogIcon tone="success" className="mx-auto">
              <Check strokeWidth={2.5} />
            </BubbleDialogIcon>
            <BubbleDialogTitle className="pr-0">Payment received</BubbleDialogTitle>
            <BubbleDialogDescription>We sent the receipt to your inbox.</BubbleDialogDescription>
            <BubbleDialogClose className={`${primary} mt-6 w-full`}>Done</BubbleDialogClose>
          </BubbleDialogContent>
        </BubbleDialog>
      </div>

      <p aria-live="polite" className="min-h-5 text-sm text-foreground/75">
        {invited && `Invite sent to ${invited}`}
      </p>
    </div>
  )
}
