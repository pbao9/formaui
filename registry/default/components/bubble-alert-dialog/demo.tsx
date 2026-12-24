"use client"

import * as React from "react"
import { LogOut, Trash2 } from "lucide-react"

import {
  BubbleAlertDialog,
  BubbleAlertDialogAction,
  BubbleAlertDialogCancel,
  BubbleAlertDialogContent,
  BubbleAlertDialogDescription,
  BubbleAlertDialogFooter,
  BubbleAlertDialogIcon,
  BubbleAlertDialogTitle,
  BubbleAlertDialogTrigger,
} from "./bubble-alert-dialog"

const trigger =
  "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-5 text-sm font-medium transition-[background-color,scale] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-97 motion-reduce:transition-none"

export default function BubbleAlertDialogDemo() {
  const [status, setStatus] = React.useState("")

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-3">
        <BubbleAlertDialog>
          <BubbleAlertDialogTrigger className={trigger}>
            <Trash2 aria-hidden className="size-4" /> Delete board
          </BubbleAlertDialogTrigger>
          <BubbleAlertDialogContent>
            <BubbleAlertDialogIcon tone="danger">
              <Trash2 />
            </BubbleAlertDialogIcon>
            <BubbleAlertDialogTitle>Delete “Coast trip”?</BubbleAlertDialogTitle>
            <BubbleAlertDialogDescription>
              All 24 photos and notes go with it. This can’t be undone.
            </BubbleAlertDialogDescription>
            <BubbleAlertDialogFooter>
              <BubbleAlertDialogCancel>Keep board</BubbleAlertDialogCancel>
              <BubbleAlertDialogAction onClick={() => setStatus("Board deleted")}>
                Delete board
              </BubbleAlertDialogAction>
            </BubbleAlertDialogFooter>
          </BubbleAlertDialogContent>
        </BubbleAlertDialog>

        <BubbleAlertDialog>
          <BubbleAlertDialogTrigger className={trigger}>
            <LogOut aria-hidden className="size-4" /> Leave team
          </BubbleAlertDialogTrigger>
          <BubbleAlertDialogContent effect="bubble" finish="glass">
            <BubbleAlertDialogTitle>Leave the team?</BubbleAlertDialogTitle>
            <BubbleAlertDialogDescription>
              You lose access to shared boards until someone invites you back.
            </BubbleAlertDialogDescription>
            <BubbleAlertDialogFooter>
              <BubbleAlertDialogCancel>Stay</BubbleAlertDialogCancel>
              <BubbleAlertDialogAction tone="default" onClick={() => setStatus("You left the team")}>
                Leave team
              </BubbleAlertDialogAction>
            </BubbleAlertDialogFooter>
          </BubbleAlertDialogContent>
        </BubbleAlertDialog>
      </div>
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {status}
      </p>
    </div>
  )
}
