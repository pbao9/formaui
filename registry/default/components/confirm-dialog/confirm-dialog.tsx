"use client"

import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
} from "@/components/forma-ui/alert-dialog"

export type ConfirmOptions = {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: "info" | "success" | "warning" | "danger"
}

export function useConfirm() {
  const [options, setOptions] = React.useState<ConfirmOptions | null>(null)
  const [open, setOpen] = React.useState(false)
  const resolver = React.useRef<(confirmed: boolean) => void>(null)

  const settle = React.useCallback((confirmed: boolean) => {
    resolver.current?.(confirmed)
    resolver.current = null
    setOpen(false)
  }, [])

  const confirm = React.useCallback((next: ConfirmOptions) => {
    resolver.current?.(false)
    setOptions(next)
    setOpen(true)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const dialog = options && (
    <AlertDialog open={open} onOpenChange={(next) => !next && settle(false)}>
      <AlertDialogContent {...(!options.description && { "aria-describedby": undefined })}>
        <AlertDialogIcon tone={options.tone} />
        <AlertDialogTitle>{options.title}</AlertDialogTitle>
        {options.description && (
          <AlertDialogDescription>{options.description}</AlertDialogDescription>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{options.cancelLabel ?? "Cancel"}</AlertDialogCancel>
          <AlertDialogAction
            tone={options.tone === "danger" ? "danger" : "default"}
            onClick={() => settle(true)}
          >
            {options.confirmLabel ?? "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )

  return [confirm, dialog] as const
}
