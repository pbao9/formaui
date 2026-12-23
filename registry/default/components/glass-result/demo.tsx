"use client"

import * as React from "react"

import { GlassResult } from "./glass-result"

const buttonClass = "h-10 rounded-full px-5 text-sm font-medium"

export default function GlassResultDemo() {
  const [sent, setSent] = React.useState(true)

  return sent ? (
    <GlassResult
      status="success"
      title="Your order is on its way"
      description="Order FN-2048 leaves Rotterdam tonight. We’ll email you the tracking link."
      actions={
        <button
          type="button"
          onClick={() => setSent(false)}
          className={`${buttonClass} bg-primary text-primary-foreground`}
        >
          Clear orders
        </button>
      }
    />
  ) : (
    <GlassResult
      status="empty"
      title="No orders yet"
      description="Orders appear here as soon as somebody checks out."
      actions={
        <button
          type="button"
          onClick={() => setSent(true)}
          className={`${buttonClass} glass-hover ring-1 ring-foreground/25`}
        >
          Place a test order
        </button>
      }
    />
  )
}
