"use client"

import * as React from "react"
import {
  EmailTemplate,
  emailTemplatePresets,
  type EmailTemplateSurfaceVariant,
} from "./email-template"

export default function EmailTemplateDemo() {
  const [variant, setVariant] = React.useState<EmailTemplateSurfaceVariant>("solid")

  return (
    <div className="w-full max-w-3xl space-y-3">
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
            ? "rounded-3xl bg-gradient-to-br from-indigo-200/80 via-sky-100 to-rose-200/80 p-5 dark:from-slate-900 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }
      >
        <EmailTemplate presets={emailTemplatePresets} variant={variant} />
      </div>
    </div>
  )
}
