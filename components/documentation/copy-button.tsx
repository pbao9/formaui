"use client"

import { Check, Copy } from "lucide-react"
import { cn } from "cn"

import { useCopyToClipboard } from "@/registry/default/hooks/use-copy-to-clipboard/use-copy-to-clipboard"
import { useGlassNotifications } from "@/registry/default/components/glass-notification/glass-notification"

export function CopyButton({
  text,
  label = "Copy code",
  className,
}: {
  text: string
  label?: string
  className?: string
}) {
  const { copied, copy } = useCopyToClipboard()
  const { notify } = useGlassNotifications()

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        const succeeded = await copy(text)
        notify(
          succeeded
            ? { tone: "success", title: "Copied to clipboard", duration: 1800 }
            : {
                tone: "error",
                title: "Couldn’t copy",
                description:
                  "The browser blocked clipboard access. Select the text and copy it instead.",
              }
        )
      }}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        className
      )}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  )
}
