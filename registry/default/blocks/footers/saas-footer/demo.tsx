"use client"

import * as React from "react"
import { Anchor } from "lucide-react"

import { SaasFooter } from "./saas-footer"

const columns = [
  {
    title: "Product",
    links: [
      { label: "Harbour map", href: "#map" },
      { label: "Bookings", href: "#bookings" },
      { label: "Payments", href: "#payments" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "For",
    links: [
      { label: "Marinas", href: "#marinas" },
      { label: "Sailing clubs", href: "#clubs" },
      { label: "Port groups", href: "#ports" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Guides", href: "#guides" },
      { label: "Import your berths", href: "#import" },
      { label: "Service status", href: "#status" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Jobs", href: "#jobs" },
      { label: "Contact", href: "#contact" },
    ],
  },
]

export default function SaasFooterDemo() {
  const [minimal, setMinimal] = React.useState(false)
  const legalLinks = [
    { label: "Privacy", href: "#privacy" },
    { label: "Terms", href: "#terms" },
    { label: "Cookies", href: "#cookies" },
  ]

  return (
    <div className="flex min-h-dvh flex-col justify-between">
      <label className="flex w-fit cursor-pointer items-center gap-2.5 p-5 text-sm font-medium">
        <input
          type="checkbox"
          checked={minimal}
          onChange={(event) => setMinimal(event.target.checked)}
          className="size-4 accent-primary"
        />
        Minimal version
      </label>
      <SaasFooter
        brand={
          <span className="flex items-center gap-2 font-display">
            <Anchor className="size-5" aria-hidden />
            Tidemark
          </span>
        }
        description="Berth booking and harbour maps for marinas of every size."
        columns={minimal ? [] : columns}
        newsletter={
          minimal
            ? undefined
            : {
                title: "Season notes",
                description: "One email a month, April to October.",
                onSubscribe: () => new Promise((resolve) => setTimeout(resolve, 900)),
              }
        }
        legal="© 2026 Tidemark AS"
        legalLinks={legalLinks}
      />
    </div>
  )
}
