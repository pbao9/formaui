"use client"

import * as React from "react"

import { useConfirm } from "./confirm-dialog"

export default function ConfirmDialogDemo() {
  const [confirm, dialog] = useConfirm()
  const [status, setStatus] = React.useState("")

  const remove = async () => {
    const confirmed = await confirm({
      tone: "danger",
      title: "Delete 3 invoices?",
      description: "They disappear for everyone in the workspace.",
      confirmLabel: "Delete",
    })
    setStatus(confirmed ? "Invoices deleted" : "Nothing was deleted")
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={remove}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
      >
        Delete invoices
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {status}
      </p>
      {dialog}
    </div>
  )
}
