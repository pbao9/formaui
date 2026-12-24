"use client"

import * as React from "react"

import {
  SidebarButton,
  SidebarFrame,
  type SidebarFrameProps,
} from "@/components/forma-ui/sidebar-frame"
import { NavSections, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type TrackingSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  fleet: { label: string; count: number; color: string }[]
  onTrack?: () => void
}

export function TrackingSidebar({
  sections,
  fleet,
  onTrack,
  className,
  ...props
}: TrackingSidebarProps) {
  return (
    <SidebarFrame data-slot="tracking-sidebar" className={className} {...props}>
      {onTrack && (
        <SidebarButton label="Track a parcel" icon="solar:magnifer-linear" onSelect={onTrack} />
      )}
      <NavSections sections={sections} />
      <div className="mx-3 mb-3 shrink-0 rounded-xl bg-foreground/5 p-3 group-data-collapsed/sidebar:hidden">
        <p className="text-sm text-muted-foreground">Fleet today</p>
        <div aria-hidden className="mt-2 flex h-2 gap-0.5 overflow-hidden rounded-full">
          {fleet.map(({ label, count, color }) => (
            <span key={label} style={{ flexGrow: count, backgroundColor: color }} />
          ))}
        </div>
        <ul className="mt-2 space-y-1 text-sm">
          {fleet.map(({ label, count, color }) => (
            <li key={label} className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="flex-1">{label}</span>
              <span className="tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </SidebarFrame>
  )
}
