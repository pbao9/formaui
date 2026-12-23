import registry from "@/registry.json"

export const categories = [
  {
    id: "forms",
    title: "Form Components",
    description: "Fields and controls for everything people fill in, choose or send.",
  },
  {
    id: "components",
    title: "Components",
    description: "The everyday pieces for showing content, status and location.",
  },
  {
    id: "animated",
    title: "Animated Components",
    description: "Components where movement carries part of the meaning.",
  },
  {
    id: "text-animations",
    title: "Text Animations",
    description: "Kinetic typography for streaming replies, live metrics, rotating headlines, and status cues.",
  },
  {
    id: "interactive",
    title: "Interactive Components",
    description: "Dense, keyboard-friendly tools for working with data and commands.",
  },
  {
    id: "glass",
    title: "Glass Components",
    description: "Translucent surfaces for things that float above content.",
  },
  {
    id: "glass-inputs",
    title: "Glass Inputs",
    description: "Pickers and fields that open translucent panels over the page.",
  },
  {
    id: "glass-display",
    title: "Glass Data Display",
    description: "Records, numbers, trees and pictures on a frosted surface.",
  },
  {
    id: "glass-feedback",
    title: "Glass Feedback",
    description: "Panels that ask, guide, wait or report an outcome.",
  },
  {
    id: "glass-ai",
    title: "Glass AI Elements",
    description: "Translucent building blocks for streaming chat, reasoning, tools and citations.",
  },
  {
    id: "chat",
    title: "AI & Chat Components",
    description: "Composable chat primitives supporting both solid and frosted glass surfaces.",
  },
  {
    id: "charts",
    title: "Charts & Visualization",
    description: "Ordered-dither Bayer halftone charts, funnels, rings and flow diagrams.",
  },
  {
    id: "erp",
    title: "ERP & Operations",
    description: "Approval chains, invoices, inventory monitors, audit logs and budget trackers in solid and glass finishes.",
  },
  {
    id: "crm",
    title: "CRM & Sales",
    description: "Deal pipelines, lead scoring, customer activity timelines, account health and quota trackers in solid and glass finishes.",
  },
  {
    id: "hr",
    title: "HRM & HRIS",
    description: "Org charts, leave requests, attendance clocks, payslips and performance reviews in solid and glass finishes.",
  },
  {
    id: "lms",
    title: "LMS & Learning",
    description: "Course progress cards, curriculum trees, interactive quizzes, gradebooks and certificates in solid and glass finishes.",
  },
  {
    id: "billing",
    title: "Billing & Fintech",
    description: "Subscription plans, payment methods, transaction ledgers and metered credit usage cards in solid and glass finishes.",
  },
  {
    id: "hooks",
    title: "Hooks",
    description: "Small pieces of behaviour without any interface attached.",
  },
] as const

export const blockCategories = [
  {
    id: "app-shell",
    title: "Application Shells",
    description: "Page frames with slots for navigation, header and content.",
  },
  {
    id: "sidebar",
    title: "Sidebars",
    description: "Side navigation for products with many pages.",
  },
  {
    id: "headers",
    title: "Headers",
    description: "Top bars for products and public sites.",
  },
  {
    id: "navigation",
    title: "Mobile Navigation",
    description: "Navigation within reach of a thumb.",
  },
  {
    id: "fab",
    title: "Floating UI",
    description: "Panels that open above the page without leaving it.",
  },
  {
    id: "marketing",
    title: "Marketing",
    description: "Sections that explain and sell a product.",
  },
  {
    id: "footers",
    title: "Footers",
    description: "The last stop on a public page.",
  },
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Figures and charts that take your own data.",
  },
  {
    id: "authentication",
    title: "Authentication",
    description: "Forms that get people into their account.",
  },
  {
    id: "ai",
    title: "AI Applications",
    description: "Interfaces for talking to a model. Bring your own API.",
  },
] as const

export type CategoryId = (typeof categories | typeof blockCategories)[number]["id"]
export type RegistryItem = (typeof registry.items)[number]

export const registryItems: RegistryItem[] = registry.items

export const getRegistryItem = (name: string) => registryItems.find((item) => item.name === name)

export const getItemsByCategory = (category: CategoryId) =>
  registryItems.filter((item) => item.categories.includes(category))

export const blocks = registryItems.filter((item) => item.type === "registry:block")

export const getBlockCategory = (id: string) =>
  blockCategories.find((category) => category.id === id)

export const itemHref = (name: string) =>
  blocks.some((block) => block.name === name) ? `/blocks/${name}` : `/docs/components/${name}`
