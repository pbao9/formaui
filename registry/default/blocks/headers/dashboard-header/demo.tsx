"use client"

import * as React from "react"
import { LogOut, Plus, Settings } from "lucide-react"

import { DashboardHeader } from "./dashboard-header"

const boats = [
  { name: "Aurora", owner: "Jonas Weber", berth: "N12", length: "11.2 m" },
  { name: "Kittiwake", owner: "Priya Raman", berth: "N14", length: "8.7 m" },
  { name: "Old Salt", owner: "Ngozi Okafor", berth: "S03", length: "14.0 m" },
  { name: "Petrel", owner: "Minh Đức", berth: "S08", length: "9.5 m" },
  { name: "Solveig", owner: "Sara Lind", berth: "S11", length: "12.4 m" },
]

export default function DashboardHeaderDemo() {
  const [query, setQuery] = React.useState("")
  const [message, setMessage] = React.useState("")
  const matches = boats.filter((boat) =>
    Object.values(boat).join(" ").toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="min-h-dvh w-full self-stretch bg-background">
      <DashboardHeader
        variant="glass"
        breadcrumbs={[
          { label: "Saltholm Marina", href: "#marina" },
          { label: "Boats", href: "#boats" },
        ]}
        searchPlaceholder="Search boats"
        onSearch={setQuery}
        onThemeToggle={() => document.documentElement.classList.toggle("dark")}
        actions={
          <button
            type="button"
            onClick={() => setMessage("New boat form is open.")}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="size-4" aria-hidden />
            <span className="max-sm:sr-only">Add boat</span>
          </button>
        }
        user={{
          name: "Sara Lind",
          email: "sara@saltholm.example",
          avatar: "/avatars/saralind.svg",
        }}
        userActions={[
          {
            label: "Account settings",
            icon: <Settings />,
            onSelect: () => setMessage("Account settings is open."),
          },
          {
            label: "Sign out",
            icon: <LogOut />,
            tone: "danger",
            onSelect: () => setMessage("Signed out."),
          },
        ]}
      />
      <div className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Boats</h1>
        <p role="status" className="mt-1 text-muted-foreground">
          {message || (query ? `${matches.length} found for “${query}”` : "All boats in the harbour")}
        </p>
        <ul className="mt-6 divide-y border-y">
          {matches.map((boat) => (
            <li key={boat.name} className="grid grid-cols-[1fr_auto] gap-x-6 py-4 sm:grid-cols-4">
              <span className="font-medium">{boat.name}</span>
              <span className="text-right tabular-nums sm:order-last">{boat.berth}</span>
              <span className="text-muted-foreground">{boat.owner}</span>
              <span className="text-right text-muted-foreground tabular-nums sm:text-left">
                {boat.length}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
