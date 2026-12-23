import { categories, getItemsByCategory, itemHref } from "@/lib/registry"

export type NavigationSection = {
  title: string
  links: { label: string; href: string }[]
}

const guides: NavigationSection = {
  title: "Start here",
  links: [
    { label: "Getting Started", href: "/docs" },
    { label: "Installation", href: "/docs/installation" },
    { label: "MCP", href: "/docs/mcp" },
    { label: "Foundations", href: "/docs/foundations" },
  ],
}

const componentSections: NavigationSection[] = categories.map((category) => ({
  title: category.title,
  links: getItemsByCategory(category.id).map((item) => ({
    label: item.title,
    href: itemHref(item.name),
  })),
}))

export const docsNavigation: NavigationSection[] = [
  guides,
  ...componentSections.slice(0, -1),
  { title: "Blocks", links: [{ label: "All blocks", href: "/blocks" }] },
  ...componentSections.slice(-1),
]

export const docsOrder = docsNavigation
  .flatMap((section) => section.links)
  .filter((link) => link.href.startsWith("/docs"))
