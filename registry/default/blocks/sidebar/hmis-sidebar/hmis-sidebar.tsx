"use client"

import * as React from "react"
import { cn } from "cn"

import {
  SidebarButton,
  SidebarFrame,
  type SidebarFrameProps,
} from "@/components/forma-ui/sidebar-frame"
import { NavSections, ProgressRing, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type HmisWard = { name: string; href: string; occupied: number; beds: number }

export type HmisSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  wards: HmisWard[]
  wardsLabel?: string
  emergency?: { label: string; onSelect: () => void }
}

export function HmisSidebar({
  sections,
  wards,
  wardsLabel = "Beds in use",
  emergency,
  className,
  ...props
}: HmisSidebarProps) {
  const occupancy: NavSection = {
    label: wardsLabel,
    items: wards.map(({ name, href, occupied, beds }) => {
      const share = beds > 0 ? (occupied / beds) * 100 : 0
      return {
        label: name,
        href,
        badge: `${occupied} of ${beds}`,
        icon: (
          <ProgressRing
            value={share}
            className={cn(
              share >= 90
                ? "text-red-600 dark:text-red-400"
                : share >= 75
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-teal-700 dark:text-teal-400"
            )}
          />
        ),
      }
    }),
  }

  return (
    <SidebarFrame
      data-slot="hmis-sidebar"
      className={cn(
        "border-r bg-[oklch(0.97_0.02_190)] dark:bg-[oklch(0.25_0.025_200)]",
        className
      )}
      {...props}
    >
      {emergency && (
        <SidebarButton
          label={emergency.label}
          icon="solar:siren-bold"
          onSelect={emergency.onSelect}
          className="border-transparent bg-red-700 font-semibold text-white hover:bg-red-800 focus-visible:outline-offset-2"
        />
      )}
      <NavSections sections={[...sections, occupancy]} />
    </SidebarFrame>
  )
}
