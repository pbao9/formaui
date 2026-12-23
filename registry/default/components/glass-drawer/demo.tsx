"use client"

import * as React from "react"

import {
  GlassDrawer,
  GlassDrawerClose,
  GlassDrawerContent,
  GlassDrawerTrigger,
} from "./glass-drawer"

const sides = ["left", "right", "top", "bottom"] as const
const filters = ["Free cancellation", "Breakfast included", "Pets welcome", "Step-free access"]

export default function GlassDrawerDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {sides.map((side) => (
        <GlassDrawer key={side}>
          <GlassDrawerTrigger className="glass h-11 rounded-full px-5 text-sm font-medium capitalize">
            {side}
          </GlassDrawerTrigger>
          <GlassDrawerContent
            side={side}
            title="Filters"
            description="Narrow down 214 places to stay."
            footer={
              <GlassDrawerClose className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">
                Show places
              </GlassDrawerClose>
            }
          >
            <ul className="text-sm">
              {filters.map((filter) => (
                <li key={filter}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="size-4 accent-primary" />
                    {filter}
                  </label>
                </li>
              ))}
            </ul>
          </GlassDrawerContent>
        </GlassDrawer>
      ))}
    </div>
  )
}
