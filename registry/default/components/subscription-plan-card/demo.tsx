"use client"

import * as React from "react"
import {
  SubscriptionPlanCard,
  type SubscriptionBillingCycle,
  type SubscriptionSurfaceVariant,
} from "./subscription-plan-card"

export default function SubscriptionPlanCardDemo() {
  const [variant, setVariant] = React.useState<SubscriptionSurfaceVariant>("solid")
  const [cycle, setCycle] = React.useState<SubscriptionBillingCycle>("annual")
  const [notice, setNotice] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{notice ?? ""}</span>
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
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
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : ""
        }
      >
        <SubscriptionPlanCard
          planName="Scale Workspace"
          tierLabel="Pro Tier"
          status="active"
          monthlyPrice={299}
          annualPrice={239}
          billingCycle={cycle}
          onBillingCycleChange={setCycle}
          renewalDate="Nov 15, 2026"
          seatsUsed={17}
          seatsTotal={20}
          variant={variant}
          features={[
            "Unlimited API environments",
            "SSO & SAML 2.0 provisioning",
            "99.99% uptime SLA guarantee",
            "Dedicated Slack support channel",
          ]}
          onManage={() => setNotice("Opened billing portal")}
          onUpgrade={() => setNotice("Selected Enterprise upgrade")}
        />
      </div>
    </div>
  )
}
