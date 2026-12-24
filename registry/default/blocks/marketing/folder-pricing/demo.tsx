"use client"

import * as React from "react"
import { Cpu, Database, Globe, HardDrive, MemoryStick, ShieldCheck } from "lucide-react"

import { FolderPricing, type FolderPricingPlan } from "./folder-pricing"

const plans: FolderPricingPlan[] = [
  {
    id: "starter",
    name: "Starter Hosting",
    monthly: 5,
    cta: "Get Starter",
    href: "#starter",
    specs: [
      { icon: <Cpu />, text: "1 CPU core" },
      { icon: <MemoryStick />, text: "1 GB RAM" },
      { icon: <HardDrive />, text: "10 GB NVMe storage" },
      { icon: <Globe />, text: "1 website" },
      { icon: <ShieldCheck />, text: "Free SSL certificate" },
    ],
  },
  {
    id: "business",
    name: "Business Hosting",
    monthly: 12,
    cta: "Get Business",
    href: "#business",
    badge: "Most popular",
    specs: [
      { icon: <Cpu />, text: "2 CPU cores" },
      { icon: <MemoryStick />, text: "4 GB RAM" },
      { icon: <HardDrive />, text: "40 GB NVMe storage" },
      { icon: <Globe />, text: "10 websites" },
      { icon: <Database />, text: "Daily backups, kept 7 days" },
    ],
  },
  {
    id: "agency",
    name: "Agency Hosting",
    monthly: 28,
    cta: "Get Agency",
    href: "#agency",
    specs: [
      { icon: <Cpu />, text: "4 CPU cores" },
      { icon: <MemoryStick />, text: "8 GB RAM" },
      { icon: <HardDrive />, text: "120 GB NVMe storage" },
      { icon: <Globe />, text: "50 websites" },
      { icon: <Database />, text: "Daily backups, kept 30 days" },
    ],
  },
  {
    id: "dedicated",
    name: "Dedicated Server",
    monthly: null,
    cta: "Contact us",
    href: "#dedicated",
    specs: [
      { icon: <Cpu />, text: "From 16 CPU cores" },
      { icon: <MemoryStick />, text: "From 64 GB RAM" },
      { icon: <HardDrive />, text: "Custom NVMe storage" },
      { icon: <Globe />, text: "Unlimited websites" },
      { icon: <ShieldCheck />, text: "Managed firewall" },
    ],
  },
]

export default function FolderPricingDemo() {
  const [message, setMessage] = React.useState("")

  return (
    <div className="min-h-dvh w-full self-stretch bg-background">
      <FolderPricing
        eyebrow="Web hosting"
        title="Hosting that grows with your site"
        description="Commit for longer and pay less each month. Every plan includes free migration."
        plans={plans}
        onSelectPlan={(plan, cycle, event) => {
          event.preventDefault()
          setMessage(
            plan.monthly === null
              ? "Contact form opened."
              : `${plan.name} for ${cycle.label} selected.`
          )
        }}
      />
      <p role="status" className="pb-10 text-center font-medium">
        {message}
      </p>
    </div>
  )
}
