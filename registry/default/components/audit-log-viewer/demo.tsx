"use client"

import * as React from "react"
import { AuditLogViewer, type AuditLogEntry, type AuditLogSurfaceVariant } from "./audit-log-viewer"

const sampleEntries: AuditLogEntry[] = [
  {
    id: "1",
    actor: "Nguyen Linh",
    actorRole: "Finance Admin",
    action: "updated credit limit on",
    resource: "CUST-1094",
    timestamp: "14:22:10",
    ipAddress: "10.24.8.19",
    severity: "warning",
    changes: [
      { field: "credit_limit", before: "$50,000", after: "$120,000" },
      { field: "payment_terms", before: "NET-30", after: "NET-45" },
    ],
  },
  {
    id: "2",
    actor: "Tran Hoang",
    actorRole: "ERP Operator",
    action: "posted goods receipt",
    resource: "GRN-2026-331",
    timestamp: "13:48:04",
    ipAddress: "10.24.4.112",
    severity: "info",
    changes: [{ field: "warehouse_qty", before: "84", after: "324" }],
  },
  {
    id: "3",
    actor: "System Policy",
    action: "revoked API key",
    resource: "KEY-SYNC-09",
    timestamp: "11:05:39",
    ipAddress: "172.16.0.4",
    severity: "critical",
  },
]

export default function AuditLogViewerDemo() {
  const [variant, setVariant] = React.useState<AuditLogSurfaceVariant>("solid")

  return (
    <div className="w-full max-w-2xl space-y-3">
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
            ? "rounded-3xl bg-gradient-to-br from-slate-200 via-sky-100 to-indigo-200/80 p-5 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950"
            : ""
        }
      >
        <AuditLogViewer entries={sampleEntries} variant={variant} />
      </div>
    </div>
  )
}
