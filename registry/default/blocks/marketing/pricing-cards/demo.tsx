"use client"

import * as React from "react"

import { PricingCards, type PricingPlan } from "./pricing-cards"

const plans: PricingPlan[] = [
  {
    id: "quay",
    name: "Quay",
    description: "For sailing clubs and small town quays.",
    monthly: 49,
    yearly: 39,
    cta: "Start with Quay",
    href: "#quay",
    features: ["Up to 60 berths", "Online booking page", "Card payments", "Email support"],
  },
  {
    id: "marina",
    name: "Marina",
    description: "For marinas that take visitors all season.",
    monthly: 149,
    yearly: 119,
    cta: "Start with Marina",
    href: "#marina",
    recommended: true,
    features: [
      "Up to 500 berths",
      "Everything in Quay",
      "Power and water metering",
      "Dock crew app",
      "Phone support, seven days",
    ],
  },
  {
    id: "port",
    name: "Port",
    description: "For groups that run several harbours.",
    monthly: null,
    yearly: null,
    cta: "Talk to us",
    href: "#port",
    features: [
      "Unlimited berths",
      "Everything in Marina",
      "Single sign-on",
      "Accounting integrations",
    ],
  },
]

export default function PricingCardsDemo() {
  const [message, setMessage] = React.useState("")

  return (
    <div className="min-h-dvh w-full self-stretch bg-background">
      <PricingCards
        title="Pay for the berths you run"
        description="Every plan includes the harbour map and unlimited staff accounts."
        yearlyNote="Yearly saves about 20%."
        recommendedLabel="Most harbours choose this"
        currency="EUR"
        plans={plans}
        onSelectPlan={(plan, period, event) => {
          event.preventDefault()
          setMessage(plan.monthly === null ? "Contact form opened." : `${plan.name}, billed ${period}, selected.`)
        }}
      />
      <p role="status" className="pb-10 text-center font-medium">
        {message}
      </p>
    </div>
  )
}
