"use client"

import { Anchor, BookOpen, CalendarDays, CreditCard, FileUp, Map, Radio, Zap } from "lucide-react"

import { MegaMenuNavbar } from "./mega-menu-navbar"

const sections = [
  { id: "map", title: "Harbour map", color: "bg-cobalt text-white" },
  { id: "bookings", title: "Bookings", color: "bg-marigold text-black" },
  { id: "payments", title: "Payments", color: "bg-ink text-white" },
  { id: "power", title: "Shore power", color: "bg-jade text-black" },
  { id: "guides", title: "Guides", color: "bg-coral text-black" },
  { id: "import", title: "Import your berths", color: "bg-cobalt text-white" },
  { id: "status", title: "Service status", color: "bg-marigold text-black" },
  { id: "pricing", title: "Pricing", color: "bg-ink text-white" },
  { id: "customers", title: "Customers", color: "bg-jade text-black" },
  { id: "sign-in", title: "Sign in", color: "bg-coral text-black" },
  { id: "start", title: "Start a free season", color: "bg-cobalt text-white" },
]

export default function MegaMenuNavbarDemo() {
  return (
    <div className="pt-3">
      <MegaMenuNavbar
        brand={
          <a
            href="#map"
            className="flex items-center gap-2 rounded-md font-display font-semibold focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Anchor className="size-5" aria-hidden />
            Tidemark
          </a>
        }
        items={[
          {
            label: "Product",
            groups: [
              {
                title: "Run the harbour",
                links: [
                  {
                    label: "Harbour map",
                    href: "#map",
                    description: "See every berth and who is in it.",
                    icon: <Map />,
                  },
                  {
                    label: "Bookings",
                    href: "#bookings",
                    description: "Take guests online, by phone or at the pier.",
                    icon: <CalendarDays />,
                  },
                ],
              },
              {
                title: "Get paid",
                links: [
                  {
                    label: "Payments",
                    href: "#payments",
                    description: "Cards, invoices and seasonal contracts.",
                    icon: <CreditCard />,
                  },
                  {
                    label: "Shore power",
                    href: "#power",
                    description: "Meter each socket and bill what was used.",
                    icon: <Zap />,
                  },
                ],
              },
            ],
          },
          {
            label: "Help",
            groups: [
              {
                links: [
                  { label: "Guides", href: "#guides", icon: <BookOpen /> },
                  { label: "Import your berths", href: "#import", icon: <FileUp /> },
                  { label: "Service status", href: "#status", icon: <Radio /> },
                ],
              },
            ],
          },
          { label: "Pricing", href: "#pricing" },
          { label: "Customers", href: "#customers" },
        ]}
        secondaryAction={{ label: "Sign in", href: "#sign-in" }}
        action={{ label: "Start free", href: "#start" }}
      />
      <div className="mx-3 mt-4 space-y-3 pb-3">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className={`flex h-80 items-end rounded-3xl p-7 ${section.color}`}
          >
            <h2 className="text-3xl font-semibold tracking-tight">{section.title}</h2>
          </section>
        ))}
      </div>
    </div>
  )
}
