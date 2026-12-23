"use client"

import * as React from "react"
import { OtpInput, type OtpInputMode, type OtpInputVariant } from "./otp-input"

export default function OtpInputDemo() {
  const [variant, setVariant] = React.useState<OtpInputVariant>("solid")
  const [mode, setMode] = React.useState<OtpInputMode>("numeric")
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "verified" | "error">("idle")

  const expected = mode === "numeric" ? "123456" : "A1B2C3"

  const handleChange = (next: string) => {
    setCode(next)
    if (next.length < 6 && status !== "idle") {
      setStatus("idle")
    }
  }

  const handleComplete = (completed: string) => {
    setStatus(completed.toUpperCase() === expected ? "verified" : "error")
  }

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Input mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["numeric", "alphanumeric"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={mode === item}
              onClick={() => {
                setMode(item)
                setCode("")
                setStatus("idle")
              }}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                mode === item ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item === "numeric" ? "Numeric" : "Alphanumeric"}
            </button>
          ))}
        </div>

        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((surface) => (
            <button
              key={surface}
              type="button"
              role="radio"
              aria-checked={variant === surface}
              onClick={() => setVariant(surface)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                variant === surface ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {surface === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-6 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : "rounded-2xl border bg-card/50 p-6"
        }
      >
        <div className="flex flex-col items-center gap-4">
          <OtpInput
            label="Verification code"
            length={6}
            separatorAfter={3}
            mode={mode}
            value={code}
            onChange={handleChange}
            onComplete={handleComplete}
            error={status === "error" ? `Invalid code. Try ${expected}.` : false}
            variant={variant}
          />

          <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
            <span>
              {status === "verified" ? (
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  Code verified successfully
                </span>
              ) : (
                <>Hint: enter or paste <span className="font-mono font-medium text-foreground">{expected}</span></>
              )}
            </span>
            {code.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCode("")
                  setStatus("idle")
                }}
                className="cursor-pointer rounded-md px-2 py-0.5 font-medium text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
