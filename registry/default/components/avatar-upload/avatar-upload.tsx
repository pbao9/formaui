"use client"

import * as React from "react"
import { cn } from "cn"
import { Trash2, Upload } from "lucide-react"

import { Avatar } from "@/components/forma-ui/avatar"

const button =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-card px-4 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export type AvatarUploadProps = {
  name: string
  src?: string
  maxSizeMb?: number
  onChange?: (file: File | null) => void
  className?: string
}

export function AvatarUpload({ name, src, maxSizeMb = 2, onChange, className }: AvatarUploadProps) {
  const input = React.useRef<HTMLInputElement>(null)
  const [preview, setPreview] = React.useState<string | null>()
  const [error, setError] = React.useState("")
  const shown = preview === undefined ? src : (preview ?? undefined)

  React.useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
  }, [preview])

  const pick = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("image/")) return setError("Choose an image file.")
    if (file.size > maxSizeMb * 1024 * 1024) return setError(`Keep it under ${maxSizeMb} MB.`)
    setError("")
    setPreview(URL.createObjectURL(file))
    onChange?.(file)
  }

  return (
    <div data-slot="avatar-upload" className={cn("flex items-center gap-4", className)}>
      <Avatar key={shown} name={name} src={shown} size="lg" className="size-20 text-2xl" />
      <div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} className={button}>
            <Upload aria-hidden className="size-4" /> Upload photo
          </button>
          {shown && (
            <button
              type="button"
              onClick={() => {
                setError("")
                setPreview(null)
                onChange?.(null)
              }}
              className={button}
            >
              <Trash2 aria-hidden className="size-4" /> Remove
            </button>
          )}
        </div>
        <p
          aria-live="polite"
          className={cn("mt-2 text-sm", error ? "text-destructive" : "text-muted-foreground")}
        >
          {error || `An image up to ${maxSizeMb} MB.`}
        </p>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          pick(event.target.files?.[0])
          event.target.value = ""
        }}
      />
    </div>
  )
}
