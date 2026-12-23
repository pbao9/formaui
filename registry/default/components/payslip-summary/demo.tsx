"use client"

import * as React from "react"
import { PayslipSummary, type PayslipSurfaceVariant } from "./payslip-summary"

export default function PayslipSummaryDemo() {
  const [variant, setVariant] = React.useState<PayslipSurfaceVariant>("solid")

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
            ? "rounded-3xl bg-gradient-to-br from-emerald-100 via-teal-100 to-indigo-100 p-5 dark:from-slate-900 dark:via-emerald-950/60 dark:to-slate-900"
            : ""
        }
      >
        <PayslipSummary
          employeeName="Nguyen Bao Chau"
          employeeId="EMP-0248"
          payPeriod="Dec 01 – Dec 31, 2026"
          payDate="Dec 25, 2026"
          variant={variant}
          earnings={[
            { id: "1", label: "Base Salary", amount: 5200 },
            { id: "2", label: "Performance Bonus", amount: 650 },
            { id: "3", label: "Remote Work Allowance", amount: 150 },
          ]}
          deductions={[
            { id: "1", label: "Income Tax", amount: 890 },
            { id: "2", label: "Social & Health Insurance", amount: 340 },
            { id: "3", label: "Retirement Contribution", amount: 220 },
          ]}
          onDownload={() => {}}
        />
      </div>
    </div>
  )
}
