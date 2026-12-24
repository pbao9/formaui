"use client"

import * as React from "react"
import { Circle, CircleDot, Flame, Sparkles } from "lucide-react"

import {
  Dropdown,
  DropdownCheckbox,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "./dropdown"

const PRIORITIES = [
  { id: "urgent", label: "Urgent", note: "Needs action today", icon: Flame, tone: "text-rose-500" },
  { id: "high", label: "High", note: "Current sprint target", icon: Sparkles, tone: "text-amber-500" },
  { id: "normal", label: "Normal", note: "Queued for review", icon: CircleDot, tone: "text-sky-500" },
  { id: "low", label: "Low", note: "Backlog item", icon: Circle, tone: "text-muted-foreground" },
]

export default function DropdownDemo() {
  const [selected, setSelected] = React.useState("high")
  const current = PRIORITIES.find((item) => item.id === selected) ?? PRIORITIES[1]
  const CurrentIcon = current.icon

  return (
    <div className="flex min-h-[340px] w-full items-start justify-center rounded-3xl bg-muted/60 p-8 pt-10">
      <div className="w-[264px]">
        <Dropdown defaultOpen>
          <DropdownTrigger className="pl-3.5">
            <CurrentIcon className={`size-4 ${current.tone}`} aria-hidden="true" />
            <span>{current.label}</span>
          </DropdownTrigger>
          <DropdownContent className="w-[264px]">
            {PRIORITIES.map((item, index) => {
              const Icon = item.icon
              const isSelected = item.id === selected
              return (
                <DropdownItem
                  key={item.id}
                  index={index}
                  selected={isSelected}
                  closeOnSelect
                  onSelect={() => setSelected(item.id)}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted">
                    <Icon className={`size-4 ${item.tone}`} aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate leading-tight">{item.label}</span>
                    <span className="truncate text-[11px] leading-tight text-muted-foreground">
                      {item.note}
                    </span>
                  </span>
                  <DropdownCheckbox checked={isSelected} />
                </DropdownItem>
              )
            })}
          </DropdownContent>
        </Dropdown>
      </div>
    </div>
  )
}
