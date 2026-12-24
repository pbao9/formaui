"use client"

import * as React from "react"

import { PhoneInput } from "./phone-input"

export default function PhoneInputDemo() {
  const [phone, setPhone] = React.useState({ value: "", valid: false })

  return (
    <div className="w-full max-w-sm space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-medium text-foreground" htmlFor="phone">
          Phone number
        </label>
        <span
          className={
            phone.value
              ? phone.valid
                ? "font-mono text-xs tabular-nums text-emerald-600 dark:text-emerald-400"
                : "font-mono text-xs tabular-nums text-muted-foreground"
              : "text-xs text-muted-foreground"
          }
        >
          {phone.value ? phone.value : "E.164 format"}
        </span>
      </div>
      <PhoneInput
        id="phone"
        onValueChange={(value, valid) => setPhone({ value, valid })}
      />
    </div>
  )
}
