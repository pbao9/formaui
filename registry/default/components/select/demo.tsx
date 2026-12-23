"use client"

import * as React from "react"

import { Avatar } from "@/components/forma-ui/avatar"
import { Button } from "@/components/ui/button"

import { Select, type SelectGroup } from "./select"
import { SelectSearch, type SelectSearchGroup } from "./select-search"
import members from "./team.json"

const cities: SelectGroup[] = [
  {
    label: "Asia",
    options: [
      { value: "hanoi", label: "Hanoi" },
      { value: "tokyo", label: "Tokyo" },
    ],
  },
  {
    label: "Europe",
    options: [
      { value: "lisbon", label: "Lisbon" },
      { value: "oslo", label: "Oslo", disabled: true },
    ],
  },
]

const teams: SelectSearchGroup[] = [...new Set(members.map((member) => member.team))].map(
  (team) => ({
    label: team,
    options: members
      .filter((member) => member.team === team)
      .map((member) => ({
        value: member.id,
        label: member.fullname,
        description: `@${member.username} · ${member.email ?? member.phone}`,
        keywords: [member.email, member.phone, member.phone?.replaceAll(" ", "")].filter(
          (keyword) => keyword != null
        ),
        icon: (
          <Avatar aria-hidden name={member.fullname} src={member.avatar ?? undefined} size="sm" />
        ),
      })),
  })
)

const sides = ["top", "right", "bottom", "left"] as const

export default function SelectDemo() {
  const [side, setSide] = React.useState<(typeof sides)[number]>("bottom")

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-8">
      <div className="w-full space-y-1.5">
        <label htmlFor="select-assignee" className="block text-sm font-medium">
          Assignee
        </label>
        <SelectSearch
          id="select-assignee"
          groups={teams}
          defaultValue="mem_01"
          placeholder="Choose a teammate"
          searchPlaceholder="Name, @username, email or phone"
          emptyMessage="Nobody matches."
        />
      </div>
      <div className="w-40 space-y-1.5">
        <label htmlFor="select-office" className="block text-sm font-medium">
          Office
        </label>
        <Select id="select-office" groups={cities} placeholder="City" side={side} />
      </div>
      <div role="group" aria-label="Side the office list opens on" className="flex gap-1">
        {sides.map((option) => (
          <Button
            key={option}
            size="xs"
            variant={option === side ? "secondary" : "ghost"}
            aria-pressed={option === side}
            onClick={() => setSide(option)}
            className="capitalize"
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  )
}
