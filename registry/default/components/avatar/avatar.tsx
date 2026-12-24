"use client"

import * as React from "react"
import { cn } from "cn"
import { Avatar as AvatarPrimitive } from "radix-ui"

const sizes = {
  sm: "size-8 text-xs",
  default: "size-10 text-sm",
  lg: "size-14 text-lg",
}

const shapes = {
  circle: "rounded-full",
  square: "rounded-[25%]",
}

const statusColors = {
  online: "bg-emerald-500",
  busy: "bg-red-500",
  away: "bg-amber-400",
  offline: "bg-neutral-400",
}

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]]
  return letters
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase()
}

export type AvatarProps = Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "children"> & {
  name: string
  src?: string
  size?: keyof typeof sizes
  status?: keyof typeof statusColors
  shape?: keyof typeof shapes
}

export function Avatar({
  name,
  src,
  size = "default",
  status,
  shape = "circle",
  className,
  ...props
}: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      className={cn(
        "relative inline-flex shrink-0 bg-secondary font-medium text-secondary-foreground select-none",
        sizes[size],
        shapes[shape],
        className
      )}
      {...props}
    >
      <AvatarPrimitive.Image src={src} alt="" className="size-full rounded-[inherit] object-cover" />
      <AvatarPrimitive.Fallback
        delayMs={src ? 300 : undefined}
        className="grid size-full place-items-center rounded-[inherit]"
      >
        {initialsOf(name)}
      </AvatarPrimitive.Fallback>
      {status && (
        <span
          className={cn(
            "absolute right-0 bottom-0 size-[28%] rounded-full ring-2 ring-background",
            statusColors[status]
          )}
        />
      )}
    </AvatarPrimitive.Root>
  )
}

export type AvatarGroupProps = React.ComponentProps<"ul"> & {
  people: Pick<AvatarProps, "name" | "src">[]
  max?: number
  size?: keyof typeof sizes
}

export function AvatarGroup({
  people,
  max = 4,
  size = "default",
  className,
  ...props
}: AvatarGroupProps) {
  const hidden = people.slice(max)

  return (
    <ul data-slot="avatar-group" className={cn("flex -space-x-2", className)} {...props}>
      {people.slice(0, max).map((person) => (
        <li key={person.name}>
          <Avatar {...person} size={size} className="ring-2 ring-background" />
        </li>
      ))}
      {hidden.length > 0 && (
        <li
          className={cn(
            "relative grid place-items-center rounded-full bg-foreground font-medium text-background ring-2 ring-background",
            sizes[size]
          )}
        >
          <span aria-hidden>+{hidden.length}</span>
          <span className="sr-only">{hidden.map((person) => person.name).join(", ")}</span>
        </li>
      )}
    </ul>
  )
}
