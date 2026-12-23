"use client"

import * as React from "react"
import { cn } from "cn"

import { buttonVariants } from "@/components/forma-ui/button"
import { SaasHero, type SaasHeroProps } from "./saas-hero"

const berths = [
  { id: "N10", boat: "Tern", length: 7 },
  { id: "N11", boat: null, length: 9 },
  { id: "N12", boat: "Aurora", length: 11 },
  { id: "N13", boat: "Solveig", length: 12 },
  { id: "N14", boat: null, length: 12 },
  { id: "N15", boat: "Petrel", length: 9 },
  { id: "N16", boat: "Old Salt", length: 14 },
]

function BerthPicker() {
  const [selected, setSelected] = React.useState("N14")
  const berth = berths.find(({ id }) => id === selected) ?? berths[0]

  return (
    <div className="overflow-hidden rounded-3xl bg-[#2f7f93] text-left text-white">
      <div className="flex items-end gap-1.5 px-4 pt-10 sm:gap-2.5 sm:px-6">
        {berths.map(({ id, boat, length }) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            aria-label={`${id}, ${boat ?? "free"}`}
            onClick={() => setSelected(id)}
            className="group flex h-72 min-w-0 flex-1 cursor-pointer flex-col justify-end rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span
              style={{ height: `${length * 6.4}%` }}
              className={cn(
                "w-full rounded-t-full transition-colors",
                boat
                  ? "bg-[#fffaf0] group-hover:bg-white"
                  : "border-2 border-b-0 border-dashed border-white/75 group-hover:bg-white/15",
                selected === id && (boat ? "bg-[#ffc247]!" : "border-[#ffc247] bg-[#ffc247]/30!")
              )}
            />
            <span className="mt-1 bg-[#24343d] py-2 text-center text-xs font-medium tabular-nums">
              {id}
            </span>
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-4 bg-[#24343d] px-6 py-5">
        <p aria-live="polite">
          <span className="block font-semibold">{berth.boat ?? "Free tonight"}</span>
          <span className="text-sm text-white/80">
            Berth {berth.id}, boats up to {berth.length} metres
          </span>
        </p>
        <span className="shrink-0 text-sm tabular-nums">{berth.length * 4} € a night</span>
      </div>
    </div>
  )
}

const layouts = ["split", "centered"] as const

export default function SaasHeroDemo() {
  const [layout, setLayout] = React.useState<SaasHeroProps["layout"]>("split")

  return (
    <div className="min-h-dvh w-full self-stretch bg-background">
      <SaasHero
        layout={layout}
        title="Every berth, booked and billed"
        description="Halyard shows your whole harbour on one map. Visitors reserve by boat length, the dock crew sees who is arriving, and invoices go out when they leave."
        actions={
          <>
            <a href="#trial" className={buttonVariants({ size: "lg" })}>
              Try it with your harbour
            </a>
            <a href="#tour" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Watch the tour
            </a>
          </>
        }
        note="Free for 30 days. No card needed."
        media={<BerthPicker />}
      />
      <fieldset className="mx-auto mb-10 flex w-fit gap-1 rounded-xl bg-muted p-1 text-sm">
        <legend className="sr-only">Hero layout</legend>
        {layouts.map((name) => (
          <label
            key={name}
            className="cursor-pointer rounded-lg px-4 py-2 capitalize has-checked:bg-card has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name="layout"
              className="sr-only"
              checked={layout === name}
              onChange={() => setLayout(name)}
            />
            {name}
          </label>
        ))}
      </fieldset>
    </div>
  )
}
