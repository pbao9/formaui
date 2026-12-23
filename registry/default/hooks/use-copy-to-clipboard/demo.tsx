"use client"

import { Button } from "@/components/ui/button"

import { useCopyToClipboard } from "./use-copy-to-clipboard"

const address = "Pier 4, Harbour Road 18"

export default function UseCopyToClipboardDemo() {
  const { copied, copy } = useCopyToClipboard()

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-3 pl-5">
      <span>{address}</span>
      <Button variant="secondary" onClick={() => copy(address)}>
        {copied ? "Copied" : "Copy address"}
      </Button>
    </div>
  )
}
