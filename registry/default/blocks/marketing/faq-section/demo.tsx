"use client"

import * as React from "react"

import { FaqSection, type FaqItem } from "./faq-section"

const faqItems: FaqItem[] = [
  {
    id: "trial",
    category: "Billing",
    question: "How does the 14-day free trial work?",
    answer:
      "Every new workspace starts with full Growth features for 14 days without requiring a credit card. At the end of the trial you can pick a paid plan or continue on the Free tier.",
  },
  {
    id: "switch",
    category: "Billing",
    question: "Can I switch between monthly and annual billing later?",
    answer:
      "Yes. You can change billing cycles from your Billing Settings page at any time. Unused time on your current cycle is prorated automatically as account credit.",
  },
  {
    id: "sso",
    category: "Security",
    question: "Do you support SAML SSO and SCIM provisioning?",
    answer:
      "SAML 2.0 single sign-on and SCIM directory sync are included on Enterprise plans and work out of the box with Okta, Microsoft Entra ID, and Google Workspace.",
  },
  {
    id: "data-residency",
    category: "Security",
    question: "Where is our workspace data stored?",
    answer:
      "You can choose between US East and EU Frankfurt regions when provisioning your workspace. All data is encrypted at rest with AES-256 and in transit via TLS 1.3.",
  },
  {
    id: "cli",
    category: "Product",
    question: "Can we automate deployments from GitHub Actions?",
    answer:
      "Yes. Generate a scoped API token in workspace settings and use our official CLI or GitHub Action to trigger builds, previews, and rollbacks directly from pull requests.",
  },
  {
    id: "limits",
    category: "Product",
    question: "What happens if we exceed our monthly API quota?",
    answer:
      "We notify workspace owners at 80% and 100% usage. Traffic is never abruptly cut off—you have a 72-hour grace window to upgrade or enable metered overages.",
  },
]

export default function FaqSectionDemo() {
  const [notice, setNotice] = React.useState("")

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-background">
      <FaqSection
        title="Answers before you commit"
        description="Everything teams usually ask about billing, security, and day-to-day workflows."
        items={faqItems}
        defaultOpenIds={["trial"]}
        support={{
          title: "Still have questions?",
          description: "Our engineering support team responds within two business hours.",
          ctaLabel: "Contact support",
          onCtaClick: () => setNotice("Opened support chat widget."),
          secondaryLabel: "Read docs",
          secondaryHref: "#docs",
        }}
      />
      {notice && (
        <p role="status" className="pb-8 text-sm font-medium">
          {notice}
        </p>
      )}
    </div>
  )
}
