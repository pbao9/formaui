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
    id: "hooks",
    title: "Hooks",
    description: "Small pieces of behaviour without any interface attached.",
  },
] as const

export type CategoryId = (typeof categories)[number]["id"]
export type RegistryItem = (typeof registry.items)[number]

export const registryItems: RegistryItem[] = registry.items

export const getRegistryItem = (name: string) => registryItems.find((item) => item.name === name)

export const getItemsByCategory = (category: CategoryId) =>
  registryItems.filter((item) => item.categories.includes(category))

export const itemHref = (name: string) => `/docs/components/${name}`
