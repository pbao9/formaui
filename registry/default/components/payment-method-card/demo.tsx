"use client"

import * as React from "react"
import {
  PaymentMethodCard,
  type PaymentMethodItem,
  type PaymentMethodSurfaceVariant,
} from "./payment-method-card"

const initialMethods: PaymentMethodItem[] = [
  {
    id: "pm-1",
    type: "card",
    brand: "visa",
    label: "Corporate Visa",
    last4: "4242",
    expiry: "08/2028",
    status: "active",
    isDefault: true,
  },
  {
    id: "pm-2",
    type: "card",
    brand: "mastercard",
    label: "Treasury Mastercard",
    last4: "8819",
    expiry: "01/2027",
    status: "expiring",
    isDefault: false,
  },
  {
    id: "pm-3",
    type: "bank",
    brand: "ach",
    label: "Mercury Operating Checking",
    last4: "6701",
    status: "active",
    isDefault: false,
  },
]

export default function PaymentMethodCardDemo() {
  const [variant, setVariant] = React.useState<PaymentMethodSurfaceVariant>("solid")
  const [methods, setMethods] = React.useState<PaymentMethodItem[]>(initialMethods)
  const [selectedId, setSelectedId] = React.useState<string>("pm-1")

  const handleSetDefault = (id: string) => {
    setMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })))
    setSelectedId(id)
  }

  const handleRemove = (id: string) => {
    setMethods((prev) => prev.filter((m) => m.id !== id))
  }

  const handleAdd = () => {
    const nextNum = methods.length + 1
    const newItem: PaymentMethodItem = {
      id: `pm-${Date.now()}`,
      type: "card",
      brand: "amex",
      label: `Amex Business #${nextNum}`,
      last4: String(1000 + ((nextNum * 733) % 8999)),
      expiry: "11/2029",
      status: "active",
      isDefault: methods.length === 0,
    }
    setMethods((prev) => [...prev, newItem])
    setSelectedId(newItem.id)
  }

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
        <PaymentMethodCard
          title="Saved payment methods"
          subtitle="Used for recurring invoices and metered overages"
          methods={methods}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onSetDefault={handleSetDefault}
          onRemove={handleRemove}
          onAddMethod={handleAdd}
          variant={variant}
        />
      </div>
    </div>
  )
}
