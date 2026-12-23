"use client"

import * as React from "react"

import {
  ContributionHeatmap,
  type ContributionDay,
  type ContributionTheme,
} from "./contribution-heatmap"

function buildContributionYear(): ContributionDay[] {
  const days: ContributionDay[] = []
  const end = new Date(Date.UTC(2026, 11, 20))
  const totalDays = 365

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 86_400_000)
    const y = d.getUTCFullYear()
    const m = String(d.getUTCMonth() + 1).padStart(2, "0")
    const day = String(d.getUTCDate()).padStart(2, "0")
    const weekday = d.getUTCDay()
    const seed = Math.sin(i * 12.9898 + weekday * 78.233) * 43758.5453
    const frac = seed - Math.floor(seed)
    const sprintWave = (Math.sin(i / 18) + 1) / 2
    const weekendFactor = weekday === 0 || weekday === 6 ? 0.42 : 1
    const raw = frac * sprintWave * weekendFactor
    const count = raw < 0.2 ? 0 : Math.min(18, Math.round(raw * 20))

    days.push({
      date: `${y}-${m}-${day}`,
      count,
    })
  }

  return days
}

const sampleData = buildContributionYear()
const themes: ContributionTheme[] = ["green", "blue", "violet", "amber"]

export default function ContributionHeatmapDemo() {
  const [theme, setTheme] = React.useState<ContributionTheme>("green")
  const [selected, setSelected] = React.useState<ContributionDay | null>(null)

  return (
    <div className="w-full max-w-4xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {themes.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTheme(item)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                theme === item
                  ? "bg-foreground text-background"
                  : "bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        {selected && (
          <div className="font-mono text-xs text-muted-foreground tabular-nums">
            Selected: {selected.date} ({selected.count} contributions)
          </div>
        )}
      </div>

      <ContributionHeatmap
        title="Contribution activity"
        subtitle="Daily commits and pull requests across the past year"
        data={sampleData}
        theme={theme}
        onDayClick={setSelected}
      />
    </div>
  )
}
