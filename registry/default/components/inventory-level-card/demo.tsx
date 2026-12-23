"use client"

import * as React from "react"
import { InventoryLevelCard, type InventorySurfaceVariant } from "./inventory-level-card"

export default function InventoryLevelCardDemo() {
  const [variant, setVariant] = React.useState<InventorySurfaceVariant>("solid")
  const [incoming, setIncoming] = React.useState(240)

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
            ? "rounded-3xl bg-gradient-to-br from-amber-100 via-orange-50 to-rose-200/80 p-5 dark:from-slate-900 dark:via-amber-950/60 dark:to-slate-900"
            : ""
        }
      >
        <InventoryLevelCard
          sku="SKU-4490-IND"
          productName="Industrial Thermal Label Printer"
          category="Hardware"
          available={84}
          reorderPoint={120}
          maxCapacity={500}
          incomingQty={incoming}
          incomingEta="Dec 28"
          variant={variant}
          warehouses={[
            { warehouse: "HCMC Central", quantity: 52, reserved: 14 },
            { warehouse: "Hanoi North", quantity: 32, reserved: 6 },
          ]}
          onRestock={() => setIncoming((n) => n + 100)}
        />
      </div>
    </div>
  )
}
