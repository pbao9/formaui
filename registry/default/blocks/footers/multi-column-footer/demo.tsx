"use client"

import { Mail, Rss, Sailboat } from "lucide-react"

import { MultiColumnFooter } from "./multi-column-footer"

const columns = [
  {
    title: "Product",
    links: [
      { label: "Harbour map", href: "#map" },
      { label: "Bookings", href: "#bookings" },
      { label: "Invoicing", href: "#invoicing" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Harbours",
    links: [
      { label: "Private marinas", href: "#private" },
      { label: "Town quays", href: "#town" },
      { label: "Sailing clubs", href: "#clubs" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Setup guides", href: "#guides" },
      { label: "Contact support", href: "#support" },
      { label: "System status", href: "#status" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Halyard", href: "#about" },
      { label: "Jobs", href: "#jobs" },
      { label: "Press", href: "#press" },
    ],
  },
]

export default function MultiColumnFooterDemo() {
  return (
    <div className="flex min-h-dvh w-full flex-col justify-end self-stretch bg-background">
      <MultiColumnFooter
        brand={
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Sailboat className="size-5 text-primary" aria-hidden />
            Halyard
          </p>
        }
        description="Berth booking and billing for harbours of every size, from forty moorings to four thousand."
        columns={columns}
        social={[
          { label: "News feed", href: "#feed", icon: <Rss /> },
          { label: "Email us", href: "#email", icon: <Mail /> },
        ]}
        newsletter={{
          title: "The harbour letter",
          description:
            "One email a month on running a marina: staffing, pricing and preparing for storms.",
          onSubscribe: () => new Promise((resolve) => setTimeout(resolve, 900)),
        }}
        legal="© 2026 Halyard Harbour Systems"
        legalLinks={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
      />
    </div>
  )
}
