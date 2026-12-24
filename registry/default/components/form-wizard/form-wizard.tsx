"use client"

import * as React from "react"
import { cn } from "cn"
import { Check } from "lucide-react"

export type FormWizardStep = {
  title: string
  content: React.ReactNode
}

export type FormWizardProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  steps: FormWizardStep[]
  onComplete: (data: FormData) => void
  submitLabel?: string
}

export function FormWizard({
  steps,
  onComplete,
  submitLabel = "Submit",
  className,
  ...props
}: FormWizardProps) {
  const [step, setStep] = React.useState(0)
  const panels = React.useRef<(HTMLFieldSetElement | null)[]>([])
  const last = step === steps.length - 1

  return (
    <form
      data-slot="form-wizard"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const fields = panels.current[step]?.querySelectorAll<HTMLInputElement>(
          "input, select, textarea"
        )
        const invalid = Array.from(fields ?? []).find((field) => !field.checkValidity())
        if (invalid) return invalid.reportValidity()
        if (last) onComplete(new FormData(event.currentTarget))
        else setStep(step + 1)
      }}
      className={cn("w-full", className)}
      {...props}
    >
      <ol className="mb-7 flex items-center gap-3">
        {steps.map((entry, index) => (
          <li
            key={entry.title}
            aria-current={index === step ? "step" : undefined}
            className="flex items-center gap-2 text-sm not-last:flex-1"
          >
            <span
              aria-hidden
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border border-input text-xs font-semibold text-muted-foreground tabular-nums",
                index === step && "border-2 border-primary text-primary",
                index < step && "border-primary bg-primary text-primary-foreground"
              )}
            >
              {index < step ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                index === step ? "font-medium" : "text-muted-foreground max-sm:sr-only"
              )}
            >
              {entry.title}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={cn("h-px flex-1 bg-border", index < step && "bg-primary")}
              />
            )}
          </li>
        ))}
      </ol>
      {steps.map((entry, index) => (
        <fieldset
          key={entry.title}
          ref={(node) => {
            panels.current[index] = node
          }}
          hidden={index !== step}
        >
          <legend className="sr-only">{entry.title}</legend>
          {entry.content}
        </fieldset>
      ))}
      <div className="mt-6 flex justify-between gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
        >
          Back
        </button>
        <button type="submit" className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90">
          {last ? submitLabel : "Next"}
        </button>
      </div>
    </form>
  )
}
