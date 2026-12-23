"use client"

import * as React from "react"
import { cn } from "cn"
import { Award, Check, Copy, Download, Share2, ShieldCheck } from "lucide-react"

export type CertificateSurfaceVariant = "solid" | "glass"

export type CertificateCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  recipientName: string
  courseTitle: string
  issuer: string
  issueDate: string
  credentialId: string
  hoursCompleted?: number
  variant?: CertificateSurfaceVariant
  onDownload?: () => void
  onShare?: () => void
}

export function CertificateCard({
  recipientName,
  courseTitle,
  issuer,
  issueDate,
  credentialId,
  hoursCompleted,
  variant = "solid",
  onDownload,
  onShare,
  className,
  ...props
}: CertificateCardProps) {
  const [copied, setCopied] = React.useState(false)
  const isGlass = variant === "glass"

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(credentialId)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      data-slot="certificate-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-6 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <Award className="size-4" aria-hidden />
          Certificate of Completion
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" aria-hidden />
          Verified
        </span>
      </div>

      <div className="mt-5 border-y border-border/60 py-5">
        <p className="text-xs text-muted-foreground">Awarded to</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight">{recipientName}</h3>
        <p className="mt-3 text-xs text-muted-foreground">For successfully completing</p>
        <p className="mt-1 text-base font-medium">{courseTitle}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Issued by <strong className="font-medium text-foreground">{issuer}</strong> on {issueDate}
          {hoursCompleted !== undefined ? ` · ${hoursCompleted} learning hours` : ""}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs",
            isGlass ? "glass glass-soft" : "bg-muted/60"
          )}
        >
          <span className="text-muted-foreground">ID:</span>
          <span className="font-mono font-medium">{credentialId}</span>
          <button
            type="button"
            onClick={copyId}
            aria-label="Copy credential ID"
            className="grid size-5 cursor-pointer place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onShare && (
            <button
              type="button"
              onClick={onShare}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Share2 className="size-3.5" aria-hidden />
              Share
            </button>
          )}
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Download className="size-3.5" aria-hidden />
              Download
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
