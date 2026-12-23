"use client"

import { ChartNoAxesColumn, Inbox, Package, Settings, Users } from "lucide-react"

import { GlassMenu } from "./glass-menu"

export default function GlassMenuDemo() {
  return (
    <GlassMenu
      aria-label="Store"
      defaultValue="returns"
      groups={[
        {
          items: [
            { id: "inbox", label: "Inbox", icon: <Inbox />, badge: <span>4</span> },
            {
              id: "orders",
              label: "Orders",
              icon: <Package />,
              children: [
                { id: "open", label: "Open" },
                { id: "returns", label: "Returns" },
                { id: "archive", label: "Archive" },
              ],
            },
            { id: "customers", label: "Customers", icon: <Users /> },
          ],
        },
        {
          label: "Manage",
          items: [
            { id: "reports", label: "Reports", icon: <ChartNoAxesColumn />, disabled: true },
            {
              id: "settings",
              label: "Settings",
              icon: <Settings />,
              children: [
                { id: "team", label: "Team" },
                { id: "billing", label: "Billing" },
              ],
            },
          ],
        },
      ]}
    />
  )
}
