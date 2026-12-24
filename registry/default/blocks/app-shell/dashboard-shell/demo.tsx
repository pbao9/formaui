"use client"

import * as React from "react"
import { Anchor, CalendarRange, LayoutDashboard, LogOut, Receipt, Sailboat, Users } from "lucide-react"

import { AppSidebar } from "@/components/forma-ui/app-sidebar"
import { BottomNavigation } from "@/components/forma-ui/bottom-navigation"
import { DashboardHeader } from "@/components/forma-ui/dashboard-header"
import { DashboardShell, type DashboardShellProps } from "./dashboard-shell"

const pages = [
  { label: "Overview", href: "#overview", icon: <LayoutDashboard /> },
  { label: "Bookings", href: "#bookings", icon: <CalendarRange />, badge: 3 },
  { label: "Berths", href: "#berths", icon: <Anchor /> },
  { label: "Invoices", href: "#invoices", icon: <Receipt /> },
  { label: "Crew", href: "#crew", icon: <Users /> },
]

const bookings = [
  { boat: "Aurora", skipper: "Jonas Weber", berth: "N12", dates: "12 to 15 June", status: "Confirmed" },
  { boat: "Kittiwake", skipper: "Priya Raman", berth: "N14", dates: "12 to 13 June", status: "Awaiting deposit" },
  { boat: "Old Salt", skipper: "Ngozi Okafor", berth: "S03", dates: "14 to 28 June", status: "Confirmed" },
  { boat: "Petrel", skipper: "Minh Đức", berth: "S08", dates: "15 to 16 June", status: "Confirmed" },
  { boat: "Solveig", skipper: "Sara Lind", berth: "S11", dates: "17 to 24 June", status: "Awaiting deposit" },
  { boat: "Nimbus", skipper: "Thùy Linh", berth: "N02", dates: "18 to 19 June", status: "Confirmed" },
]

const layouts = ["classic", "inset", "floating", "framed"] as const

export default function DashboardShellDemo() {
  const [activeHref, setActiveHref] = React.useState("#bookings")
  const [variant, setVariant] = React.useState<DashboardShellProps["variant"]>("classic")
  const [query, setQuery] = React.useState("")
  const [signedOut, setSignedOut] = React.useState(false)
  const page = pages.find(({ href }) => href === activeHref)
  const matches = bookings.filter((booking) =>
    Object.values(booking).join(" ").toLowerCase().includes(query.toLowerCase())
  )

  const navigate = (item: { href?: string }, event: React.MouseEvent) => {
    event.preventDefault()
    if (item.href) setActiveHref(item.href)
  }

  return (
    <DashboardShell
      variant={variant}
      storageKey="halyard-sidebar"
      sidebar={({ collapsed, setCollapsed, isDrawer, closeDrawer }) => (
        <AppSidebar
          sections={[{ items: pages }]}
          activeHref={activeHref}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          collapsible={!isDrawer}
          variant={
            isDrawer || variant === "inset" || variant === "framed"
              ? "plain"
              : variant === "floating"
                ? "floating"
                : "solid"
          }
          className={isDrawer ? "w-full" : undefined}
          onNavigate={(item, event) => {
            navigate(item, event)
            closeDrawer()
          }}
          header={
            <div className="flex h-11 items-center gap-3 px-3 font-semibold">
              <Sailboat className="size-5 shrink-0 text-primary" aria-hidden />
              <span className="truncate group-data-collapsed/sidebar:hidden">Halyard</span>
            </div>
          }
        />
      )}
      header={({ openDrawer }) => (
        <DashboardHeader
          variant={variant === "inset" || variant === "framed" ? "plain" : "glass"}
          breadcrumbs={[
            { label: "Saltholm Marina", href: "#marina" },
            { label: page?.label ?? "Overview", href: activeHref },
          ]}
          onMenuClick={openDrawer}
          onSearch={setQuery}
          searchPlaceholder="Search bookings"
          onThemeToggle={() => document.documentElement.classList.toggle("dark")}
          user={{
            name: "Sara Lind",
            email: "sara@saltholm.example",
            avatar: "/avatars/saralind.svg",
          }}
          userActions={[
            {
              label: signedOut ? "Sign in" : "Sign out",
              icon: <LogOut />,
              onSelect: () => setSignedOut(!signedOut),
            },
          ]}
        />
      )}
      mobileNavigation={
        <BottomNavigation
          variant="glass"
          items={pages}
          activeHref={activeHref}
          onNavigate={navigate}
        />
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{page?.label}</h1>
          <p role="status" className="mt-1 text-muted-foreground">
            {signedOut
              ? "You’re signed out."
              : query
                ? `${matches.length} bookings match “${query}”`
                : "Arrivals for the next seven days"}
          </p>
        </div>
        <fieldset className="hidden gap-1 rounded-xl bg-foreground/6 p-1 text-sm lg:flex">
          <legend className="sr-only">Shell layout</legend>
          {layouts.map((name) => (
            <label
              key={name}
              className="cursor-pointer rounded-lg px-3 py-1.5 capitalize has-checked:bg-card has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="layout"
                className="sr-only"
                checked={variant === name}
                onChange={() => setVariant(name)}
              />
              {name}
            </label>
          ))}
        </fieldset>
      </div>
      <ul className="mt-6 divide-y border-y">
        {matches.map((booking) => (
          <li
            key={booking.boat}
            className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-0.5 py-4 md:grid-cols-[1.2fr_1.2fr_0.5fr_1fr_1fr]"
          >
            <span className="font-medium">{booking.boat}</span>
            <span className="text-right tabular-nums md:order-3 md:text-left">{booking.berth}</span>
            <span className="text-muted-foreground md:order-2">{booking.skipper}</span>
            <span className="text-right text-muted-foreground md:order-4 md:text-left">
              {booking.dates}
            </span>
            <span className="text-sm md:order-5 md:text-base">{booking.status}</span>
          </li>
        ))}
      </ul>
    </DashboardShell>
  )
}
