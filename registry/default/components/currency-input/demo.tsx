"use client"

import * as React from "react"

import { CurrencyInput } from "./currency-input"

export default function CurrencyInputDemo() {
  const [amount, setAmount] = React.useState<number | null>(1250000)

  return (
    <div className="w-full max-w-xs space-y-2">
      <label className="block text-sm font-medium" htmlFor="amount">
        Amount
      </label>
      <CurrencyInput id="amount" value={amount} onValueChange={setAmount} placeholder="0" />
      <p className="text-sm text-muted-foreground">Value: {amount ?? "empty"}</p>
    </div>
  )
}
