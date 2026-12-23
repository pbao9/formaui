"use client"

import type { GlassTreeNode } from "@/components/forma-ui/glass-tree"

import { GlassTreeSelect } from "./glass-tree-select"

const departments: GlassTreeNode[] = [
  {
    id: "operations",
    label: "Operations",
    children: [
      {
        id: "harbour",
        label: "Harbour",
        children: [
          { id: "pilots", label: "Pilots" },
          { id: "dock-crew", label: "Dock crew" },
        ],
      },
      { id: "maintenance", label: "Maintenance" },
    ],
  },
  {
    id: "passengers",
    label: "Passengers",
    children: [
      { id: "ticketing", label: "Ticketing" },
      { id: "lost-property", label: "Lost property" },
    ],
  },
  { id: "finance", label: "Finance", disabled: true },
]

export default function GlassTreeSelectDemo() {
  return (
    <div className="glass w-full max-w-xs space-y-5 rounded-3xl p-6">
      <div className="space-y-1.5">
        <label htmlFor="team" className="text-sm font-medium">
          Your team
        </label>
        <GlassTreeSelect
          id="team"
          nodes={departments}
          defaultValue={["dock-crew"]}
          placeholder="Choose a team"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="notify" className="text-sm font-medium">
          Teams to notify
        </label>
        <GlassTreeSelect
          id="notify"
          checkable
          nodes={departments}
          defaultValue={["pilots", "ticketing"]}
          placeholder="Choose teams"
        />
      </div>
    </div>
  )
}
