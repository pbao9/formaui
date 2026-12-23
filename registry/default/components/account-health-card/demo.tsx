"use client"

import * as React from "react"
import { AccountHealthCard, type AccountHealthSurfaceVariant } from "./account-health-card"

export default function AccountHealthCardDemo() {
  const [variant, setVariant] = React.useState<AccountHealthSurfaceVariant>("solid")

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-emerald-100 via-sky-100 to-indigo-100 p-5 dark:from-slate-900 dark:via-emerald-950/60 dark:to-slate-900"
            : ""
        }
      >
        <AccountHealthCard
          accountName="Saigon FinTech Group"
          tier="Enterprise"
          arr="$96,000"
          renewalDays={42}
          healthScore={68}
          nps={48}
          owner="Vo Thao Vy"
          variant={variant}
          adoption={[
            { label: "Active licensed seats", value: 84 },
            { label: "Automated workflow usage", value: 62 },
            { label: "Executive dashboard logins", value: 45 },
          ]}
          riskFlags={["Executive sponsor changed last month — QBR scheduled."]}
        />
      </div>
    </div>
  )
}
