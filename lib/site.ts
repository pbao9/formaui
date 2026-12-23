export const site = {
  name: "Forma UI",
  description:
    "Open-source React components built on shadcn/ui. Preview them live, then install the source into your own project.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://formaui.devro-tech.com").replace(/\/$/, ""),
  github: process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/devrosoftware/formaui",
}

export const mainNavigation = [
  { label: "Components", href: "/components" },
  { label: "Blocks", href: "/blocks" },
  { label: "Templates", href: "/templates" },
  { label: "Documentation", href: "/docs" },
]
