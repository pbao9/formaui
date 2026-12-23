"use client"

import * as React from "react"

import {
  BillingSettings,
  type BillingInterval,
  type BillingInvoice,
  type PaymentMethod,
} from "./billing-settings"

const initialPaymentMethods: PaymentMethod[] = [
  {
    id: "pm-1",
    brand: "Visa",
    last4: "4242",
    expiry: "08/28",
    holderName: "Elena Rostova",
    isDefault: true,
  },
  {
    id: "pm-2",
    brand: "Mastercard",
    last4: "8819",
    expiry: "11/26",
    holderName: "Acme Operations",
    isDefault: false,
  },
]

const sampleInvoices: BillingInvoice[] = [
  { id: "inv-1", number: "INV-2026-0412", date: "Apr 1, 2026", amount: 79, status: "paid" },
  { id: "inv-2", number: "INV-2026-0312", date: "Mar 1, 2026", amount: 79, status: "paid" },
  { id: "inv-3", number: "INV-2026-0212", date: "Feb 1, 2026", amount: 79, status: "paid" },
  { id: "inv-4", number: "INV-2026-0112", date: "Jan 1, 2026", amount: 99, status: "void" },
]

export default function BillingSettingsDemo() {
  const [interval, setInterval] = React.useState<BillingInterval>("annual")
  const [methods, setMethods] = React.useState<PaymentMethod[]>(initialPaymentMethods)
  const [notice, setNotice] = React.useState("")

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-4 self-stretch bg-background p-4 sm:p-8">
      <BillingSettings
        plan={{
          id: "pro",
          name: "Growth Plan",
          description: "Unlimited workspaces, priority queue, and audit logs for scaling teams.",
          status: "active",
          monthlyPrice: 99,
          annualPrice: 79,
          renewsAt: "May 1, 2026",
          seatsUsed: 12,
          seatsLimit: 15,
        }}
        interval={interval}
        onIntervalChange={(next) => {
          setInterval(next)
          setNotice(`Switched preview to ${next} billing.`)
        }}
        usage={[
          { id: "api", label: "API requests", used: 842000, limit: 1000000, unit: "calls" },
          { id: "storage", label: "Asset storage", used: 38, limit: 100, unit: "GB" },
          { id: "webhooks", label: "Webhook deliveries", used: 49500, limit: 50000, unit: "events" },
          { id: "builds", label: "Concurrent builds", used: 3, limit: 10, unit: "runners" },
        ]}
        paymentMethods={methods}
        invoices={sampleInvoices}
        onChangePlan={() => setNotice("Opened plan selector modal.")}
        onCancelPlan={() => setNotice("Opened cancellation confirmation dialog.")}
        onAddPaymentMethod={() => {
          const nextIndex = methods.length + 1
          const last4 = String(3000 + nextIndex * 117).slice(-4)
          setMethods((current) => [
            ...current,
            {
              id: `pm-${Date.now()}`,
              brand: "Amex",
              last4,
              expiry: "04/29",
              holderName: "Elena Rostova",
              isDefault: current.length === 0,
            },
          ])
          setNotice(`Added Amex ending in ${last4}.`)
        }}
        onSetDefaultPaymentMethod={(id) => {
          setMethods((current) =>
            current.map((item) => ({ ...item, isDefault: item.id === id }))
          )
          setNotice("Updated default payment method.")
        }}
        onRemovePaymentMethod={(id) => {
          setMethods((current) => current.filter((item) => item.id !== id))
          setNotice("Removed payment method.")
        }}
        onDownloadInvoice={async (invoice) => {
          await new Promise<void>((resolve) => setTimeout(resolve, 600))
          setNotice(`Downloaded ${invoice.number}.pdf.`)
        }}
      />
      <p role="status" className="min-h-6 text-sm font-medium">
        {notice}
      </p>
    </div>
  )
}
