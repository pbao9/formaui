"use client"

import * as React from "react"
import { Anchor, BookOpen, CalendarRange, CloudSun, LifeBuoy, Map, Receipt, Sailboat } from "lucide-react"

import { MarketingNavbar } from "./marketing-navbar"

const items = [
  {
    label: "Product",
    groups: [
      {
        title: "On the water",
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
            description: "Take reservations by length and draught.",
            icon: <CalendarRange />,
          },
          {
            label: "Weather holds",
            href: "#weather",
            description: "Extend stays when the wind picks up.",
            icon: <CloudSun />,
          },
        ],
      },
      {
        title: "In the office",
        links: [
          {
            label: "Invoicing",
            href: "#invoicing",
            description: "Bill moorings, power and water together.",
            icon: <Receipt />,
          },
          {
            label: "Berth records",
            href: "#records",
            description: "Keep surveys and repairs with the berth.",
            icon: <Anchor />,
          },
        ],
      },
    ],
    featured: (
      <a
        href="#season"
        onClick={(event) => event.preventDefault()}
        className="flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-[url(/scenes/harbor.svg)] bg-cover bg-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="bg-card p-4 text-sm leading-5">
          <span className="block font-medium">Season checklist</span>
          <span className="text-muted-foreground">Get ready before the first boats arrive.</span>
        </span>
      </a>
    ),
  },
  {
    label: "Resources",
    groups: [
      {
        links: [
          {
            label: "Guides",
            href: "#guides",
            description: "Set up a harbour step by step.",
            icon: <BookOpen />,
          },
          {
            label: "Support",
            href: "#support",
            description: "Reach a person, seven days a week.",
            icon: <LifeBuoy />,
          },
        ],
      },
    ],
  },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
]

const buttonClass =
  "flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default function MarketingNavbarDemo() {
  const [active, setActive] = React.useState({ label: "Halyard", href: "#home" })

  const open = (label: string, href: string) => (event: React.MouseEvent) => {
    event.preventDefault()
    setActive({ label, href })
  }

  return (
    <div className="min-h-dvh w-full self-stretch bg-[url(/scenes/harbor.svg)] bg-cover bg-center">
      <div className="mx-auto max-w-6xl p-3">
        <MarketingNavbar
          brand={
            <a
              href="#home"
              onClick={open("Halyard", "#home")}
              className="flex items-center gap-2 rounded-md font-semibold"
            >
              <Sailboat className="size-5 text-primary" aria-hidden />
              Halyard
            </a>
          }
          items={items}
          activeHref={active.href}
          onNavigate={(link, event) => {
            event.preventDefault()
            setActive(link)
          }}
          actions={
            <>
              <a
                href="#sign-in"
                onClick={open("Sign in", "#sign-in")}
                className={`${buttonClass} hover:bg-foreground/8 max-sm:hidden`}
              >
                Sign in
              </a>
              <a
                href="#trial"
                onClick={open("Start a trial", "#trial")}
                className={`${buttonClass} bg-foreground text-background hover:bg-foreground/85`}
              >
                Start a trial
              </a>
            </>
          }
          mobileActions={
            <a
              href="#sign-in"
              onClick={open("Sign in", "#sign-in")}
              className={`${buttonClass} border border-foreground/20 hover:bg-foreground/6 sm:hidden`}
            >
              Sign in
            </a>
          }
        />
      </div>
      <p
        role="status"
        className="mx-auto mt-[46dvh] w-fit rounded-full bg-card px-5 py-2.5 text-sm font-medium"
      >
        Current page: {active.label}
      </p>
    </div>
  )
}
