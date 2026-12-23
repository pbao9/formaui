"use client"

import { GlassTransfer } from "./glass-transfer"

const permissions = [
  { id: "projects", label: "View projects", description: "Read every project" },
  { id: "edit", label: "Edit projects", description: "Change names and members" },
  { id: "invoices", label: "View invoices", description: "Read billing history" },
  { id: "export", label: "Export data", description: "Download CSV files" },
  { id: "members", label: "Invite members", description: "Send invitations" },
  { id: "owner", label: "Transfer ownership", description: "Owners only", disabled: true },
]

export default function GlassTransferDemo() {
  return (
    <GlassTransfer
      className="max-w-xl"
      items={permissions}
      defaultValue={["projects"]}
      titles={["Permissions", "Granted"]}
    />
  )
}
