"use client"

import * as React from "react"
import { CertificateCard, type CertificateSurfaceVariant } from "./certificate-card"

export default function CertificateCardDemo() {
  const [variant, setVariant] = React.useState<CertificateSurfaceVariant>("solid")

  return (
    <div className="w-full max-w-xl space-y-3">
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
            ? "rounded-3xl bg-gradient-to-br from-amber-100 via-sky-100 to-indigo-200/80 p-5 dark:from-slate-900 dark:via-amber-950/50 dark:to-slate-900"
            : ""
        }
      >
        <CertificateCard
          recipientName="Nguyen Hoang Minh"
          courseTitle="Certified Enterprise ERP & HRIS Specialist"
          issuer="Forma Academy"
          issueDate="Dec 23, 2026"
          credentialId="FRM-2026-8841-CERT"
          hoursCompleted={24}
          variant={variant}
          onShare={() => {}}
          onDownload={() => {}}
        />
      </div>
    </div>
  )
}
