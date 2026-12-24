"use client"

import * as React from "react"
import {
  Contact,
  FileText,
  Layers,
  Moon,
  ReceiptText,
  Send,
  Sun,
  Users,
  Workflow,
} from "lucide-react"

import { NotchNavbar } from "./notch-navbar"

const items = [
  {
    label: "Features",
    groups: [
      {
        links: [
          {
            label: "People",
            href: "#people",
            description: "Records, shifts and leave in one place.",
            icon: <Users />,
          },
          {
            label: "Customers",
            href: "#customers",
            description: "Every lead and conversation with its owner.",
            icon: <Contact />,
          },
          {
            label: "Quotes",
            href: "#quotes",
            description: "Send a price and see when it is opened.",
            icon: <FileText />,
          },
        ],
      },
      {
        links: [
          {
            label: "Invoices",
            href: "#invoices",
            description: "Know who has paid and who is late.",
            icon: <ReceiptText />,
          },
          {
            label: "Automation",
            href: "#automation",
            description: "Hand repeat work to simple rules.",
            icon: <Workflow />,
          },
        ],
      },
    ],
  },
  { label: "Solutions", href: "#solutions" },
  { label: "Pricing", href: "#pricing" },
  { label: "Questions", href: "#questions" },
]

const sections = [
  { id: "people", title: "People" },
  { id: "customers", title: "Customers" },
  { id: "quotes", title: "Quotes" },
  { id: "invoices", title: "Invoices" },
  { id: "automation", title: "Automation" },
  { id: "solutions", title: "Solutions" },
  { id: "pricing", title: "Pricing" },
  { id: "questions", title: "Questions" },
]

const buttonClass =
  "flex h-9 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default function NotchNavbarDemo() {
  const [dark, setDark] = React.useState(false)

  return (
    <div className={`w-full self-stretch ${dark ? "dark" : ""}`}>
      <div className="min-h-dvh bg-background text-foreground">
        <NotchNavbar
          brand={
            <a
              href="#top"
              className="flex items-center gap-2 rounded-md text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Layers className="size-5 text-primary" aria-hidden />
              Fernway
            </a>
          }
          items={items}
          actions={
            <>
              <button
                type="button"
                aria-label={dark ? "Use light theme" : "Use dark theme"}
                onClick={() => setDark(!dark)}
                className="grid size-9 cursor-pointer place-items-center rounded-full transition-colors hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
              </button>
              <a href="#top" className={`${buttonClass} hover:bg-foreground/8 max-sm:hidden`}>
                Sign in
              </a>
              <a
                href="#pricing"
                className={`${buttonClass} bg-primary text-primary-foreground hover:bg-primary/90 max-sm:hidden`}
              >
                <Send className="size-3.5" aria-hidden />
                Try it for 7 days
              </a>
            </>
          }
          mobileActions={
            <div className="grid grid-cols-2 gap-2 sm:hidden">
              <a href="#top" className={`${buttonClass} h-11 border hover:bg-foreground/6`}>
                Sign in
              </a>
              <a
                href="#pricing"
                className={`${buttonClass} h-11 bg-primary text-primary-foreground hover:bg-primary/90`}
              >
                Try for 7 days
              </a>
            </div>
          }
        />
        <section
          id="top"
          className="flex min-h-dvh flex-col items-center justify-center bg-linear-to-b from-background to-primary/15 px-6 pt-16 text-center"
        >
          <h1 className="max-w-[16ch] text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Run the whole company from one place
          </h1>
          <p className="mt-4 text-muted-foreground">Scroll to see the header fold into a notch.</p>
        </section>
        <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="flex h-72 scroll-mt-20 items-end rounded-2xl border bg-card p-6"
            >
              <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
