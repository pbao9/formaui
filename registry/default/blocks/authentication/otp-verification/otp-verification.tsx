"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckCircle2, CircleAlert, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react"

export type OtpVerificationProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  title?: React.ReactNode
  description?: React.ReactNode
  brand?: React.ReactNode
  destination: string
  maskDestination?: boolean
  length?: number
  resendCooldown?: number
  autoSubmit?: boolean
  submitLabel?: string
  successTitle?: React.ReactNode
  successDescription?: React.ReactNode
  onVerify: (code: string) => Promise<{ error: string } | void> | { error: string } | void
  onResend?: () => Promise<{ error: string } | void> | { error: string } | void
  onChangeDestination?: () => void
  footer?: React.ReactNode
}

const failureMessage = "Verification failed. Check your connection and try again."

function formatMaskedDestination(value: string) {
  const trimmed = value.trim()
  if (trimmed.includes("@")) {
    const [local, domain] = trimmed.split("@")
    if (!local || !domain) return trimmed
    const visible = local.slice(0, Math.min(2, local.length))
    return `${visible}${"•".repeat(Math.max(3, local.length - visible.length))}@${domain}`
  }
  const digits = trimmed.replace(/\D/g, "")
  if (digits.length >= 4) {
    const tail = digits.slice(-4)
    return `••• ••• ${tail}`
  }
  return trimmed
}

export function OtpVerification({
  title = "Check your inbox",
  description,
  brand,
  destination,
  maskDestination = true,
  length = 6,
  resendCooldown = 30,
  autoSubmit = true,
  submitLabel = "Verify code",
  successTitle = "Verification complete",
  successDescription = "Your identity has been confirmed. You can continue safely.",
  onVerify,
  onResend,
  onChangeDestination,
  footer,
  className,
  ...props
}: OtpVerificationProps) {
  const [digits, setDigits] = React.useState<string[]>(() => Array.from({ length }, () => ""))
  const [status, setStatus] = React.useState<"idle" | "verifying" | "verified" | "error">("idle")
  const [error, setError] = React.useState<string | null>(null)
  const [resending, setResending] = React.useState(false)
  const [resendNotice, setResendNotice] = React.useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = React.useState(resendCooldown)

  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([])
  const id = React.useId()

  React.useEffect(() => {
    if (secondsLeft <= 0 || status === "verified") return
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current <= 1 ? 0 : current - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [secondsLeft, status])

  const displayDestination = maskDestination ? formatMaskedDestination(destination) : destination
  const code = digits.join("")
  const isComplete = code.length === length && digits.every((digit) => digit !== "")

  const verifyCode = React.useCallback(
    async (value: string) => {
      if (status === "verifying" || status === "verified") return
      if (value.length < length) {
        setStatus("error")
        setError(`Enter all ${length} digits to continue.`)
        const firstEmpty = digits.findIndex((item) => !item)
        inputRefs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus()
        return
      }
      setError(null)
      setResendNotice(null)
      setStatus("verifying")
      try {
        const result = await onVerify(value)
        if (result?.error) {
          setStatus("error")
          setError(result.error)
          inputRefs.current[length - 1]?.focus()
        } else {
          setStatus("verified")
        }
      } catch {
        setStatus("error")
        setError(failureMessage)
      }
    },
    [digits, length, onVerify, status]
  )

  const focusIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index))
    inputRefs.current[clamped]?.focus()
    inputRefs.current[clamped]?.select()
  }

  const applyDigits = (startIndex: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "")
    if (!cleaned) return
    const next = [...digits]
    let cursor = startIndex
    for (const char of cleaned) {
      if (cursor >= length) break
      next[cursor] = char
      cursor += 1
    }
    setDigits(next)
    if (status === "error") {
      setStatus("idle")
      setError(null)
    }
    if (cursor < length) {
      focusIndex(cursor)
    } else {
      inputRefs.current[length - 1]?.focus()
    }
    const joined = next.join("")
    if (autoSubmit && joined.length === length && next.every((item) => item !== "")) {
      void verifyCode(joined)
    }
  }

  const handleChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    if (value === "") {
      const next = [...digits]
      next[index] = ""
      setDigits(next)
      if (status === "error") {
        setStatus("idle")
        setError(null)
      }
      return
    }
    applyDigits(index, value)
  }

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault()
      const next = [...digits]
      if (next[index]) {
        next[index] = ""
        setDigits(next)
      } else if (index > 0) {
        next[index - 1] = ""
        setDigits(next)
        focusIndex(index - 1)
      }
      if (status === "error") {
        setStatus("idle")
        setError(null)
      }
      return
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      focusIndex(index - 1)
      return
    }
    if (event.key === "ArrowRight") {
      event.preventDefault()
      focusIndex(index + 1)
      return
    }
    if (event.key === "Home") {
      event.preventDefault()
      focusIndex(0)
      return
    }
    if (event.key === "End") {
      event.preventDefault()
      focusIndex(length - 1)
    }
  }

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pasted = event.clipboardData.getData("text")
    const cleaned = pasted.replace(/\D/g, "")
    if (!cleaned) return
    const start = cleaned.length >= length ? 0 : index
    applyDigits(start, cleaned)
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void verifyCode(code)
  }

  const handleResend = async () => {
    if (!onResend || resending || secondsLeft > 0 || status === "verifying") return
    setResending(true)
    setError(null)
    setResendNotice(null)
    try {
      const result = await onResend()
      if (result?.error) {
        setError(result.error)
      } else {
        setSecondsLeft(resendCooldown)
        setDigits(Array.from({ length }, () => ""))
        setStatus("idle")
        setResendNotice(`A new ${length}-digit code was sent to ${displayDestination}.`)
        inputRefs.current[0]?.focus()
      }
    } catch {
      setError("Could not resend the code. Try again shortly.")
    } finally {
      setResending(false)
    }
  }

  return (
    <div
      data-slot="otp-verification"
      className={cn(
        "@container w-full max-w-md overflow-hidden rounded-3xl border bg-card p-6 text-card-foreground @sm:p-10",
        className
      )}
      {...props}
    >
      {brand ?? (
        <div className="grid size-11 place-items-center rounded-2xl bg-primary/12 text-primary">
          <ShieldCheck className="size-5" aria-hidden />
        </div>
      )}

      {status === "verified" ? (
        <div role="status" className="mt-6 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-600/12 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200">
            <CheckCircle2 className="size-3.5" aria-hidden />
            Verified
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{successTitle}</h1>
          <p className="text-pretty text-muted-foreground">{successDescription}</p>
        </div>
      ) : (
        <>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight @sm:text-3xl">{title}</h1>
          <p className="mt-2 text-pretty text-sm text-muted-foreground @sm:text-base">
            {description ?? (
              <>
                Enter the {length}-digit verification code sent to{" "}
                <span className="font-medium text-foreground">{displayDestination}</span>.
              </>
            )}
          </p>

          {onChangeDestination && (
            <button
              type="button"
              onClick={onChangeDestination}
              className="mt-2 cursor-pointer rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Use a different destination
            </button>
          )}

          {error && (
            <p
              id={`${id}-error`}
              role="alert"
              className="mt-5 flex gap-2.5 rounded-lg bg-red-600/10 p-3 text-sm leading-5 text-red-800 dark:bg-red-400/12 dark:text-red-200"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </p>
          )}

          {resendNotice && (
            <p
              role="status"
              className="mt-5 rounded-lg bg-emerald-600/10 p-3 text-sm leading-5 text-emerald-800 dark:bg-emerald-400/12 dark:text-emerald-200"
            >
              {resendNotice}
            </p>
          )}

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-6">
            <fieldset disabled={status === "verifying"}>
              <legend className="sr-only">{length}-digit verification code</legend>
              <div
                className="grid gap-2 @sm:gap-2.5"
                style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
              >
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      inputRefs.current[index] = element
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={length}
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`Digit ${index + 1} of ${length}`}
                    aria-invalid={status === "error"}
                    aria-describedby={error ? `${id}-error` : undefined}
                    value={digit}
                    onChange={(event) => handleChange(index, event)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={(event) => handlePaste(index, event)}
                    onFocus={(event) => event.currentTarget.select()}
                    className={cn(
                      "h-12 w-full rounded-xl border bg-background text-center font-mono text-lg font-semibold text-foreground tabular-nums transition-colors @sm:h-14 @sm:text-xl",
                      "hover:border-foreground/35 outline-none focus:border-ring disabled:cursor-not-allowed disabled:opacity-50",
                      status === "error"
                        ? "border-red-600 dark:border-red-400"
                        : digit
                          ? "border-primary/60 bg-card"
                          : "border-input"
                    )}
                  />
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              aria-busy={status === "verifying" || undefined}
              disabled={status === "verifying" || !isComplete}
              className="relative inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-[background-color,scale] duration-150 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              {status === "verifying" && (
                <span className="absolute inset-0 grid place-items-center">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                </span>
              )}
              <span className={cn(status === "verifying" && "opacity-0")}>{submitLabel}</span>
            </button>
          </form>

          {onResend && (
            <div className="mt-5 flex items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>Didn’t receive a code?</span>
              <button
                type="button"
                disabled={secondsLeft > 0 || resending || status === "verifying"}
                onClick={handleResend}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
              >
                <RefreshCw className={cn("size-3.5", resending && "animate-spin")} aria-hidden />
                {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend code"}
              </button>
            </div>
          )}
        </>
      )}

      {footer && <div className="mt-6 border-t pt-5 text-sm text-muted-foreground">{footer}</div>}
    </div>
  )
}
