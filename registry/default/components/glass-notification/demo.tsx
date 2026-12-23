"use client"

import * as React from "react"
import { cn } from "cn"

import {
  GlassNotificationProvider,
  useGlassNotifications,
  type GlassNotificationOptions,
  type GlassNotificationPosition,
  type GlassNotificationStack,
} from "./glass-notification"

const positions: { value: GlassNotificationPosition; className: string }[] = [
  { value: "top-left", className: "col-start-1 row-start-1" },
  { value: "top-center", className: "col-start-2 row-start-1" },
  { value: "top-right", className: "col-start-3 row-start-1" },
  { value: "left-center", className: "col-start-1 row-start-2" },
  { value: "right-center", className: "col-start-3 row-start-2" },
  { value: "bottom-left", className: "col-start-1 row-start-3" },
  { value: "bottom-center", className: "col-start-2 row-start-3" },
  { value: "bottom-right", className: "col-start-3 row-start-3" },
]

const stacks: { value: GlassNotificationStack; label: string }[] = [
  { value: "list", label: "List" },
  { value: "pile", label: "Pile" },
  { value: "fan", label: "Fan" },
]

const durations = [
  { value: 3000, label: "3s" },
  { value: 5000, label: "5s" },
  { value: 10000, label: "10s" },
  { value: Infinity, label: "Keep" },
]

const messages: GlassNotificationOptions[] = [
  {
    tone: "success",
    title: "Conversation archived",
    description: "It stays searchable for 30 days.",
  },
  {
    tone: "error",
    title: "Couldn’t sync calendar",
    description: "Check your connection, then try again.",
  },
  { title: "Mai shared a file with you", action: { label: "Open", onClick: () => {} } },
]

const optionClass =
  "glass-hover h-9 rounded-full px-4 text-sm font-medium aria-pressed:bg-foreground aria-pressed:text-background"

function Options<Value extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}) {
  return (
    <div role="group" aria-label={label} className="glass flex rounded-full p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={optionClass}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function PositionPicker({
  value,
  onChange,
}: {
  value: GlassNotificationPosition
  onChange: (value: GlassNotificationPosition) => void
}) {
  const { notify } = useGlassNotifications()
  const count = React.useRef(0)

  return (
    <div
      role="group"
      aria-label="Position"
      className="glass grid aspect-video w-72 grid-cols-3 grid-rows-3 gap-2 rounded-2xl p-2"
    >
      {positions.map((position) => (
        <button
          key={position.value}
          type="button"
          aria-label={position.value}
          title={position.value}
          aria-pressed={position.value === value}
          onClick={() => onChange(position.value)}
          className={cn(
            "glass-hover group grid place-items-center rounded-xl",
            position.className
          )}
        >
          <span className="h-2 w-8 rounded-full bg-foreground/30 group-aria-pressed:bg-foreground" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => notify(messages[count.current++ % messages.length])}
        className="col-start-2 row-start-2 rounded-full bg-foreground text-sm font-medium text-background"
      >
        Notify
      </button>
    </div>
  )
}

export default function GlassNotificationDemo() {
  const [position, setPosition] = React.useState<GlassNotificationPosition>("bottom-right")
  const [stack, setStack] = React.useState<GlassNotificationStack>("pile")
  const [duration, setDuration] = React.useState(5000)

  return (
    <GlassNotificationProvider
      position={position}
      stack={stack}
      duration={duration}
      showProgress
    >
      <div className="flex flex-col items-center gap-4">
        <PositionPicker value={position} onChange={setPosition} />
        <Options label="Stack" options={stacks} value={stack} onChange={setStack} />
        <Options label="Duration" options={durations} value={duration} onChange={setDuration} />
      </div>
    </GlassNotificationProvider>
  )
}
